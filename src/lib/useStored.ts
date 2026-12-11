import { useCallback, useRef, useState } from 'react'
import { read, write } from './storage'

/** useState that persists to LocalStorage. Remount (via `key`) to switch the storage key. */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const keyRef = useRef(key)
  const [state, setState] = useState<T>(() => read<T>(key, fallback))
  const set = useCallback((v: T | ((prev: T) => T)) => {
    setState((prev) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v
      write(keyRef.current, next)
      return next
    })
  }, [])
  return [state, set]
}
