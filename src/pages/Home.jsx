
import { useState, useEffect, useRef } from 'react'
import {
    Sun,
    Moon,
    Plus,
    KeyRound,
    SendHorizontal,
    Sparkles,
    Eye,
    EyeOff,
} from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'

const KEY_STORAGE = 'sarvam_api_key'
const CHAT_STORAGE = 'sarvam_chat_history'
const THEME_STORAGE = 'sarvis_theme'
const API_URL = 'https://api.sarvam.ai/v1/chat/completions'
const MODEL = 'sarvam-105b'

const SYSTEM_PROMPT =
    'You are a helpful assistant. Reply in the same language the user writes in.'

// Safe localStorage helpers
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

// Hide reasoning tags from model responses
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
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="key-title"
        >
            <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xl">
                <h2
                    id="key-title"
                    className="text-lg font-semibold tracking-tight"
                >
                    Add your Sarvam AI API key
                </h2>

                <p className="mt-1.5 text-sm text-muted-foreground">
                    The key is saved only in this browser (localStorage) and
                    sent only to api.sarvam.ai. Get one from the{' '}
                    <a
                        href="https://dashboard.sarvam.ai"
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-indigo-600 underline underline-offset-4 dark:text-indigo-400"
                    >
                        Sarvam dashboard
                    </a>
                    .
                </p>

                <div className="mt-4 flex items-center gap-2">
                    <input
                        ref={inputRef}
                        type={show ? 'text' : 'password'}
                        value={value}
                        placeholder="Paste API key"
                        autoComplete="off"
                        spellCheck={false}
                        onChange={(e) => setValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && submit()}
                        className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />

                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="inline-flex h-10 items-center justify-center rounded-lg border border-input bg-background px-3 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        aria-label={show ? 'Hide API key' : 'Show API key'}
                    >
                        {show ? (
                            <EyeOff className="size-4" />
                        ) : (
                            <Eye className="size-4" />
                        )}
                    </button>
                </div>

                <div className="mt-5 flex items-center gap-2">
                    {onRemove && (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                        >
                            Remove key
                        </button>
                    )}

                    <span className="flex-1" />

                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="rounded-lg border border-input px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                        >
                            Cancel
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={submit}
                        disabled={!value.trim()}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Save key
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function Home() {
    const [theme, setTheme] = useState(() => {
        const saved = store.get(THEME_STORAGE)

        if (saved === 'light' || saved === 'dark') return saved

        return window.matchMedia?.('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
    })

    const [apiKey, setApiKey] = useState(() => store.get(KEY_STORAGE) || '')
    const [showKeyDialog, setShowKeyDialog] = useState(
        () => !store.get(KEY_STORAGE)
    )
    const [messages, setMessages] = useState(loadHistory)
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const endRef = useRef(null)
    const abortRef = useRef(null)
    const textareaRef = useRef(null)

    // Apply theme globally
    useEffect(() => {
        const root = document.documentElement

        root.classList.toggle('dark', theme === 'dark')
        store.set(THEME_STORAGE, theme)
    }, [theme])

    // Persist chat history
    useEffect(() => {
        store.set(CHAT_STORAGE, JSON.stringify(messages))
    }, [messages])

    // Auto-scroll
    useEffect(() => {
        endRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end',
        })
    }, [messages, loading])

    // Auto-grow textarea
    useEffect(() => {
        const el = textareaRef.current

        if (!el) return

        el.style.height = 'auto'
        el.style.height = Math.min(el.scrollHeight, 160) + 'px'
    }, [input])

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
    }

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
        abortRef.current = null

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
                    messages: [
                        { role: 'system', content: SYSTEM_PROMPT },
                        ...next,
                    ],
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
                    throw new Error(
                        detail || 'The API key was rejected. Enter a valid key.'
                    )
                }

                if (res.status === 429) {
                    throw new Error(
                        detail || 'Rate limit reached. Wait a moment and try again.'
                    )
                }

                throw new Error(detail || `Request failed (${res.status}).`)
            }

            const data = await res.json()

            const reply =
                cleanReply(data?.choices?.[0]?.message?.content) ||
                '(Empty response)'

            setMessages((m) => [
                ...m,
                { role: 'assistant', content: reply },
            ])
        } catch (err) {
            if (err.name === 'AbortError') return

            setError(
                err instanceof TypeError
                    ? 'Could not reach Sarvam AI. Check your connection, or CORS if this persists.'
                    : err.message
            )
        } finally {
            if (abortRef.current === controller) {
                abortRef.current = null
                setLoading(false)
            }
        }
    }

    const onKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            send()
        }
    }

    return (
        <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background text-foreground">

            {/* Single Header */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                    <SidebarTrigger className="-ml-1" />

                    <div className="h-4 w-px bg-border" />

                    <span className="text-sm font-semibold tracking-tight">
                        SarvisAI Chat
                    </span>

                    <span className="hidden rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-600 sm:inline-block dark:text-indigo-400">
                        {MODEL}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={clearChat}
                        disabled={!messages.length && !loading}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Plus className="size-3.5" />
                        <span className="hidden sm:inline">New chat</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowKeyDialog(true)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                    >
                        <KeyRound className="size-3.5 text-indigo-500" />
                        <span className="hidden sm:inline">API key</span>
                    </button>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                        {theme === 'dark' ? (
                            <Sun className="size-4" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </button>
                </div>
            </header>

            {/* Chat Thread */}
            <main
                className="min-h-0 flex-1 overflow-y-auto px-4 py-6"
                aria-live="polite"
            >
                <div className="mx-auto flex max-w-3xl flex-col gap-4">
                    {messages.length === 0 && !loading && (
                        <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
                            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-600 ring-1 ring-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-400">
                                <Sparkles className="size-6" />
                            </div>

                            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                Ask anything, in any Indian language.
                            </h1>

                            <p className="mt-2 max-w-md text-sm text-muted-foreground">
                                Type a message below. Press Enter to send, or
                                Shift+Enter for a new line.
                            </p>
                        </div>
                    )}

                    {messages.map((m, i) => (
                        <div
                            key={i}
                            className={`flex ${m.role === 'user'
                                    ? 'justify-end'
                                    : 'justify-start'
                                }`}
                        >
                            <div
                                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[75%] ${m.role === 'user'
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'border border-border/60 bg-muted/60 text-foreground'
                                    }`}
                            >
                                {m.content}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex justify-start">
                            <div
                                className="flex items-center gap-1.5 rounded-2xl border border-border/60 bg-muted/60 px-4 py-3"
                                aria-label="Sarvam is replying"
                            >
                                <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.3s]" />
                                <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.15s]" />
                                <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70" />
                            </div>
                        </div>
                    )}

                    {error && (
                        <div
                            className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    <div ref={endRef} />
                </div>
            </main>

            {/* Composer */}
            <div className="shrink-0 border-t border-border/60 bg-background/80 px-4 pt-3 pb-2 backdrop-blur-md">
                <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-input bg-card p-2 shadow-sm focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/15">
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        value={input}
                        placeholder="Message Sarvam AI..."
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={onKeyDown}
                        className="max-h-40 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />

                    <button
                        type="button"
                        onClick={send}
                        disabled={loading || !input.trim()}
                        aria-label="Send message"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <span>Send</span>
                        <SendHorizontal className="size-3.5" />
                    </button>
                </div>

                <footer className="mx-auto mt-2 max-w-3xl truncate text-center text-[11px] text-muted-foreground/80">
                    SarvisAI · Powered by Sarvam AI ({MODEL}) · AI responses may contain inaccuracies.
                </footer>
            </div>

            {/* API Key Dialog */}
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
