
import {
    createContext,
    useContext,
    useLayoutEffect,
    useState,
} from 'react'

const THEME_STORAGE = 'sarvis_theme'

const ThemeContext = createContext(null)

function getInitialTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE)

        if (savedTheme === 'light' || savedTheme === 'dark') {
            return savedTheme
        }
    } catch {
        // Ignore unavailable localStorage
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme)

    useLayoutEffect(() => {
        const root = document.documentElement

        root.classList.toggle('dark', theme === 'dark')
        root.style.colorScheme = theme

        try {
            localStorage.setItem(THEME_STORAGE, theme)
        } catch {
            // Ignore unavailable localStorage
        }
    }, [theme])

    const toggleTheme = () => {
        setTheme((previous) =>
            previous === 'dark' ? 'light' : 'dark'
        )
    }

    return (
        <ThemeContext.Provider
            value={{
                theme,
                setTheme,
                toggleTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = useContext(ThemeContext)

    if (!context) {
        throw new Error(
            'useTheme must be used within a ThemeProvider'
        )
    }

    return context
}
