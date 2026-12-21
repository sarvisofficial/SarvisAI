
import {
    Sun,
    Moon,
    Plus,
    KeyRound,
} from 'lucide-react'

import { SidebarTrigger } from '@/components/ui/sidebar'
import { useTheme } from '@/context/ThemeContext'

const ACTION_BUTTON =
    'inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40'

export default function Header({
    title = 'SarvisAI Chat',
    model,
    onNewChat,
    onApiKey,
    disableNewChat = false,
}) {
    const { theme, toggleTheme } = useTheme()

    const isDark = theme === 'dark'

    const themeLabel = `Switch to ${isDark ? 'light' : 'dark'
        } mode`

    return (
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/80 px-3 backdrop-blur-md sm:px-4">
            {/* Left Section */}
            <div className="flex min-w-0 items-center gap-2.5">
                <SidebarTrigger className="-ml-1 shrink-0" />

                <div className="h-4 w-px shrink-0 bg-border" />

                <span className="truncate text-sm font-semibold tracking-tight">
                    {title}
                </span>

                {model && (
                    <span className="hidden shrink-0 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-600 sm:inline-block dark:text-indigo-400">
                        {model}
                    </span>
                )}
            </div>

            {/* Right Section */}
            <div className="flex shrink-0 items-center gap-2">
                {onNewChat && (
                    <button
                        type="button"
                        onClick={onNewChat}
                        disabled={disableNewChat}
                        className={ACTION_BUTTON}
                        aria-label="New chat"
                        title="New chat"
                    >
                        <Plus className="size-3.5" />

                        <span className="hidden sm:inline">
                            New chat
                        </span>
                    </button>
                )}

                {onApiKey && (
                    <button
                        type="button"
                        onClick={onApiKey}
                        className={ACTION_BUTTON}
                        aria-label="Manage API key"
                        title="Manage API key"
                    >
                        <KeyRound className="size-3.5 text-indigo-500" />

                        <span className="hidden sm:inline">
                            API key
                        </span>
                    </button>
                )}

                {/* Global Theme Toggle */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={themeLabel}
                    title={themeLabel}
                    className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                    {isDark ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </button>
            </div>
        </header>
    )
}
