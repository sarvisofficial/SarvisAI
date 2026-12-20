import { useState, useEffect, useRef } from 'react'
import './App.css'

const KEY_STORAGE = 'sarvam_api_key'
const CHAT_STORAGE = 'sarvam_chat_history'
const API_URL = 'https://api.sarvam.ai/v1/chat/completions'
const MODEL = 'sarvam-105b'
const SYSTEM_PROMPT =
  'You are a helpful assistant. Reply in the same language the user writes in.'

// Safe localStorage helpers (private mode / blocked storage)
const store = {
  get(k) {
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v)
    } catch {
      /* ignore */
    }
  },
  remove(k) {
    try {
      localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
  },
}

// Sarvam-m may return reasoning inside <think> tags; hide it.
const cleanReply = (text = '') =>
  text
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/<think>[\s\S]*$/, '')
    .trim()

function loadHistory() {
  try {
    const raw = store.get(CHAT_STORAGE)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function KeyDialog({ initialKey, onSave, onCancel, onRemove }) {
  const [value, setValue] = useState(initialKey || '')
  const [show, setShow] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const submit = () => {
    const trimmed = value.trim()
    if (trimmed) onSave(trimmed)
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="key-title">
      <div className="dialog">
        <h2 id="key-title">Add your Sarvam AI API key</h2>
        <p>
          The key is saved only in this browser (localStorage) and sent only to
          api.sarvam.ai. Get one from the{' '}
          <a href="https://dashboard.sarvam.ai" target="_blank" rel="noreferrer">
            Sarvam dashboard
          </a>
          .
        </p>
        <div className="key-row">
          <input
            ref={inputRef}
            type={show ? 'text' : 'password'}
            value={value}
            placeholder="Paste API key"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
          <button type="button" className="ghost" onClick={() => setShow((s) => !s)}>
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
        <div className="dialog-actions">
          {onRemove && (
            <button type="button" className="danger" onClick={onRemove}>
              Remove key
            </button>
          )}
          <span className="spacer" />
          {onCancel && (
            <button type="button" className="ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="button" className="primary" onClick={submit} disabled={!value.trim()}>
            Save key
          </button>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [apiKey, setApiKey] = useState(() => store.get(KEY_STORAGE) || '')
  const [showKeyDialog, setShowKeyDialog] = useState(() => !store.get(KEY_STORAGE))
  const [messages, setMessages] = useState(loadHistory)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const abortRef = useRef(null)
  const textareaRef = useRef(null)

  // Persist chat history
  useEffect(() => {
    store.set(CHAT_STORAGE, JSON.stringify(messages))
  }, [messages])

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }, [input])

  const saveKey = (key) => {
    store.set(KEY_STORAGE, key)
    setApiKey(key)
    setShowKeyDialog(false)
    setError('')
  }

  const removeKey = () => {
    store.remove(KEY_STORAGE)
    setApiKey('')
    setShowKeyDialog(true)
  }

  const clearChat = () => {
    abortRef.current?.abort()
    setMessages([])
    setError('')
    setLoading(false)
  }

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    if (!apiKey) {
      setShowKeyDialog(true)
      return
    }

    const next = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setError('')
    setLoading(true)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': apiKey,
        },
        body: JSON.stringify({
          model: MODEL,
          temperature: 0.6,
          max_tokens: 1500,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...next],
        }),
      })

      if (!res.ok) {
        let detail = ''
        try {
          const body = await res.json()
          detail = body?.error?.message || body?.message || ''
        } catch {
          /* ignore */
        }
        if (res.status === 401 || res.status === 403) {
          setShowKeyDialog(true)
          throw new Error(detail || 'The API key was rejected. Enter a valid key.')
        }
        if (res.status === 429) {
          throw new Error(detail || 'Rate limit reached. Wait a moment and try again.')
        }
        throw new Error(detail || `Request failed (${res.status}).`)
      }

      const data = await res.json()
      const reply = cleanReply(data?.choices?.[0]?.message?.content) || '(Empty response)'
      setMessages((m) => [...m, { role: 'assistant', content: reply }])
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(
        err instanceof TypeError
          ? 'Could not reach Sarvam AI. Check your connection, or CORS if this persists.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-name">Sarvium Chat</span>
          <span className="brand-sub">{MODEL}</span>
        </div>
        <div className="topbar-actions">
          <button type="button" className="ghost" onClick={clearChat} disabled={!messages.length}>
            New chat
          </button>
          <button type="button" className="ghost" onClick={() => setShowKeyDialog(true)}>
            API key
          </button>
        </div>
      </header>

      <main className="thread" aria-live="polite">
        {messages.length === 0 && !loading && (
          <div className="empty">
            <h1>Ask anything, in any Indian language.</h1>
            <p>Type a message below. Enter sends, Shift+Enter adds a new line.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="bubble">{m.content}</div>
          </div>
        ))}

        {loading && (
          <div className="msg assistant">
            <div className="bubble typing" aria-label="Sarvam is replying">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <div ref={endRef} />
      </main>

      <footer className="composer">
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          placeholder="Message Sarvam AI"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="button" className="primary" onClick={send} disabled={loading || !input.trim()}>
          Send
        </button>
      </footer>

      {showKeyDialog && (
        <KeyDialog
          initialKey={apiKey}
          onSave={saveKey}
          onCancel={apiKey ? () => setShowKeyDialog(false) : undefined}
          onRemove={apiKey ? removeKey : undefined}
        />
      )}
    </div>
  )
}

export default App