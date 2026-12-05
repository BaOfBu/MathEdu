import { create } from 'zustand'

type Theme = 'light' | 'dark'

const THEME_KEY = 'mathedu_theme'

function apply(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'dark') root.classList.add('dark')
  else root.classList.remove('dark')
}

function initialTheme(): Theme {
  return (localStorage.getItem(THEME_KEY) as Theme) || 'light'
}

interface ThemeStore {
  theme: Theme
  toggle: () => void
}

export const useTheme = create<ThemeStore>((set, get) => ({
  theme: initialTheme(),
  toggle: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(THEME_KEY, next)
    apply(next)
    set({ theme: next })
  },
}))

apply(initialTheme())
