import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ThemeContext } from '@/components/theme-context'
import type {
  ThemeContextValue,
  ThemePreference,
} from '@/components/theme-context'
const THEME_STORAGE_KEY = 'ts-demo-theme'

function getStoredPreference(): ThemePreference {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'light' || stored === 'dark' || stored === 'system'
    ? stored
    : 'system'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(getStoredPreference)
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const media =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null
    const applyTheme = () => {
      const nextTheme =
        preference === 'system'
          ? media?.matches
            ? 'dark'
            : 'light'
          : preference
      setResolvedTheme(nextTheme)
      document.documentElement.classList.toggle('dark', nextTheme === 'dark')
      localStorage.setItem(THEME_STORAGE_KEY, preference)
    }

    applyTheme()
    if (preference !== 'system' || !media) return

    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [preference])

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      toggleTheme: () =>
        setPreference((current) =>
          current === 'system' ? 'dark' : current === 'dark' ? 'light' : 'system',
        ),
    }),
    [preference, resolvedTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
