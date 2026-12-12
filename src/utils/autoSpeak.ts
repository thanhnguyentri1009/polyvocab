import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'review-auto-speak'

// App-wide setting: whether review sessions read the word aloud after a
// correct answer. On by default; persisted, and shared by every screen.
function read(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

let enabled = read()
const listeners = new Set<() => void>()

export function setAutoSpeak(next: boolean) {
  enabled = next
  try {
    localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
  } catch {
    // localStorage may be unavailable — the choice just won't persist
  }
  if (!next) window.speechSynthesis?.cancel()
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAutoSpeak() {
  return useSyncExternalStore(subscribe, () => enabled)
}
