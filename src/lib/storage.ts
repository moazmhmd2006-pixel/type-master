/**
 * Thin persistence layer. Everything the app saves goes through here, so replacing
 * LocalStorage with a real API/database later only means re-implementing these few
 * functions (see README → "Adding a backend").
 */
const NS = 'tm:'

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(NS + key)
    if (raw == null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function write<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value))
    return true
  } catch {
    // quota exceeded / private mode: fail soft, the app keeps working in memory
    return false
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(NS + key)
  } catch {
    /* ignore */
  }
}

export function keysWithPrefix(prefix: string): string[] {
  const out: string[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(NS + prefix)) out.push(k.slice(NS.length))
    }
  } catch {
    /* ignore */
  }
  return out
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
}
