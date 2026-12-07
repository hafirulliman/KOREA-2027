import { useEffect, useState } from 'react'

const PREFIX = 'korea2027.'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

// useState that automatically saves to localStorage on every change.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() =>
    read(key, typeof initialValue === 'function' ? initialValue() : initialValue),
  )

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      // storage full or blocked (e.g. private mode) – keep working in memory
    }
  }, [key, value])

  return [value, setValue]
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
