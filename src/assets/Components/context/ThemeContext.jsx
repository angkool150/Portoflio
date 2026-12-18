// context/ThemeContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()
const THEME_STORAGE_KEY = 'portfolio-theme'

function getInitialIsLight() {
    if (typeof window === 'undefined') return false
    try {
        return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light'
    } catch {
        return false
    }
}

export function ThemeProvider({ children }) {
    const [isLight, setIsLight] = useState(getInitialIsLight)

    useEffect(() => {
        document.documentElement.classList.toggle('light', isLight)
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, isLight ? 'light' : 'dark')
        } catch {
            // Ignore storage errors in restricted environments
        }
    }, [isLight])

    const toggleTheme = () => {
        setIsLight(prev => !prev)
    }

    return (
        <ThemeContext.Provider value={{ isLight, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => useContext(ThemeContext)