export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'theme-mode'

// Falls back to the OS preference when the user hasn't picked one yet.
// index.html runs the same logic inline before first paint to avoid a flash.
export function getThemeMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // localStorage may be unavailable
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function setThemeMode(mode: ThemeMode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // localStorage may be unavailable — the choice just won't persist
  }
  applyThemeMode(mode)
}

export function applyThemeMode(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', mode === 'dark' ? '#151618' : '#f6f5f1')
}
