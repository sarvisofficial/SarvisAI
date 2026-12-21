import { useEffect, useMemo, useState } from 'react'
import {
    Calendar,
    Check,
    Database,
    FileText,
    GitBranch,
    Globe,
    HardDrive,
    ListChecks,
    Mail,
    MessageSquare,
    PenTool,
    Plus,
    Search,
    Table,
    Terminal,
    X,
} from 'lucide-react'
import Header from '@/components/header/Header'

const STORAGE_KEY = 'sarvis_connected_plugins'

const CATEGORIES = ['All', 'Productivity', 'Developer', 'Communication', 'Data', 'Web', 'Design']

// `color` is the icon tile background. Swap `icon` for brand SVGs if you want exact logos.
const DesktopExtensionData = [
    {
        id: 'VsCode',
        name: 'Visual Studio Code',
        description: 'Search files, read code and run commands in VS Code.',
        category: 'Developer',
        icon: Terminal,
        color: '#007acc',
        scopes: ['Read files', 'Run commands'],
    },
    {
        id: 'GoogleDocs',
        name: 'Google Docs',
        description: 'Search and edit your Google Docs documents.',
        category: 'Productivity',
        icon: FileText,
        color: '#4285f4',
        scopes: ['Read documents', 'Edit documents'],
    }
]

function loadConnected() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        const parsed = raw ? JSON.parse(raw) : []
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

function PluginIcon({ plugin, size = 44 }) {
    const Icon = plugin.icon
    return (
        <div
            className="flex shrink-0 items-center justify-center rounded-xl text-white"
            style={{ width: size, height: size, backgroundColor: plugin.color }}
            aria-hidden="true"
        >
            <Icon size={size * 0.5} />
        </div>
    )
}

function ConnectDialog({ plugin, onConfirm, onCancel }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onCancel()
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onCancel])

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="connect-title"
            onClick={onCancel}
        >
            <div
                className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-lg"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <PluginIcon plugin={plugin} size={40} />
                        <h2 id="connect-title" className="text-lg font-semibold">
                            Connect {plugin.name}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-md p-1 text-muted-foreground hover:bg-muted"
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>

                <p className="mt-4 text-sm text-muted-foreground">
                    SarvisAI will be able to use {plugin.name} in your chats. It will be allowed to:
                </p>
                <ul className="mt-3 space-y-2">
                    {plugin.scopes.map((scope) => (
                        <li key={scope} className="flex items-center gap-2 text-sm">
                            <Check size={16} className="shrink-0 text-green-600" />
                            {scope}
                        </li>
                    ))}
                </ul>

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => onConfirm(plugin.id)}
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        Connect
                    </button>
                </div>
            </div>
        </div>
    )
}

function PluginCard({ plugin, connected, onAdd, onRemove }) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 text-card-foreground transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <PluginIcon plugin={plugin} />
                {connected ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-medium text-green-700 dark:text-green-400">
                        <Check size={12} /> Connected
                    </span>
                ) : (
                    <button
                        type="button"
                        onClick={() => onAdd(plugin)}
                        className="flex size-9 items-center justify-center rounded-full border text-muted-foreground hover:bg-primary hover:text-primary-foreground"
                        aria-label={`Connect ${plugin.name}`}
                        title={`Connect ${plugin.name}`}
                    >
                        <Plus size={18} />
                    </button>
                )}
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{plugin.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{plugin.description}</p>
            </div>

            <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{plugin.category}</span>
                {connected && (
                    <button
                        type="button"
                        onClick={() => onRemove(plugin.id)}
                        className="text-xs text-muted-foreground underline-offset-2 hover:text-destructive hover:underline"
                    >
                        Disconnect
                    </button>
                )}
            </div>
        </div>
    )
}

const DesktopExtension = () => {
    const [connected, setConnected] = useState(loadConnected)
    const [query, setQuery] = useState('')
    const [category, setCategory] = useState('All')
    const [pending, setPending] = useState(null)

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(connected))
        } catch {
            /* ignore */
        }
    }, [connected])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return DesktopExtensionData.filter((p) => {
            const matchesCategory = category === 'All' || p.category === category
            const matchesQuery =
                !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
            return matchesCategory && matchesQuery
        })
    }, [query, category])

    const connect = (id) => {
        setConnected((list) => (list.includes(id) ? list : [...list, id]))
        setPending(null)
    }

    const disconnect = (id) => {
        setConnected((list) => list.filter((x) => x !== id))
    }

    return (
        <>
            <Header />


            <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight">Plugins</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Connect tools and apps so the AI can work with them.{' '}
                        <span className="font-medium text-foreground">
                            {connected.length} connected
                        </span>
                    </p>
                </header>

                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search plugins"
                            className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map((c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setCategory(c)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${category === c
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-muted'
                                    }`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
                        No plugins match your search.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((plugin) => (
                            <PluginCard
                                key={plugin.id}
                                plugin={plugin}
                                connected={connected.includes(plugin.id)}
                                onAdd={setPending}
                                onRemove={disconnect}
                            />
                        ))}
                    </div>
                )}

                {pending && (
                    <ConnectDialog
                        plugin={pending}
                        onConfirm={connect}
                        onCancel={() => setPending(null)}
                    />
                )}
            </div>
        </>
    )
}

export default DesktopExtension