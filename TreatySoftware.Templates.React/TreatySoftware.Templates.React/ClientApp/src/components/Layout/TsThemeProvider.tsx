import React, { createContext, useContext, useState } from 'react'
import {
    FluentProvider,
    webLightTheme,
    webDarkTheme,
    type Theme,
    Button,
    makeStyles,
} from '@fluentui/react-components'
import { WeatherSunnyRegular, WeatherMoonRegular } from '@fluentui/react-icons'

// ─── Types ─────────────────────────────────────────────────────────────────────

export type ThemeMode = 'light' | 'dark'

interface ThemeContextValue {
    mode: ThemeMode
    setMode: (mode: ThemeMode) => void
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const THEME_STORAGE_KEY = 'ts-theme'

const THEMES: Record<ThemeMode, Theme> = {
    light: webLightTheme,
    dark: webDarkTheme,
}

// ─── Context ───────────────────────────────────────────────────────────────────

const ThemeContext = createContext<ThemeContextValue>({
    mode: 'light',
    setMode: () => {},
})

export function useTheme(): ThemeContextValue {
    return useContext(ThemeContext)
}

// ─── Provider ──────────────────────────────────────────────────────────────────

interface TsThemeProviderProps {
    children: React.ReactNode
    dir?: 'ltr' | 'rtl'
}

export function TsThemeProvider({ children, dir }: TsThemeProviderProps) {
    const [mode, setModeState] = useState<ThemeMode>(() => {
        const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null
        return stored === 'dark' ? 'dark' : 'light'
    })

    const setMode = (newMode: ThemeMode) => {
        localStorage.setItem(THEME_STORAGE_KEY, newMode)
        setModeState(newMode)
    }

    return (
        <ThemeContext.Provider value={{ mode, setMode }}>
            <FluentProvider theme={THEMES[mode]} dir={dir}>
                {children}
            </FluentProvider>
        </ThemeContext.Provider>
    )
}

// ─── Toggle button ─────────────────────────────────────────────────────────────

const useToggleStyles = makeStyles({
    button: { minWidth: 'auto' },
})

export function ThemeToggleButton() {
    const { mode, setMode } = useTheme()
    const styles = useToggleStyles()
    const isDark = mode === 'dark'

    return (
        <Button
            appearance="subtle"
            size="small"
            icon={isDark ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
            onClick={() => setMode(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className={styles.button}
        />
    )
}
