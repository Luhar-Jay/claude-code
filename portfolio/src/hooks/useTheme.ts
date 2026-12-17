import { useCallback, useState } from 'react'

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    /* storage unavailable (private mode) — theme still applies for this visit */
  }
}

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  // Side effects run in the event handler, not in the state updater, so the updater stays pure.
  // Only an explicit toggle persists a choice; until then the OS preference applies (see index.html).
  const toggle = useCallback(() => {
    const next = !dark
    applyTheme(next)
    setDark(next)
  }, [dark])

  return { dark, toggle }
}
