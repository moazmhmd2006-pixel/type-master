/**
 * Client-side accounts (LocalStorage). Passwords are never stored in clear text: they are
 * salted and hashed with PBKDF2-SHA256 (WebCrypto). IMPORTANT: this is a *local-only* account
 * system – anything stored in the browser can be edited by the person using that browser, so
 * the admin role here is a convenience, not a security boundary. For a public deployment, move
 * these functions behind a real API (see README → "Adding a backend").
 */
import type { User } from './types'
import { read, write, uid } from './storage'

export const DEFAULT_ADMIN_EMAIL = 'admin@typemaster.local'
export const DEFAULT_ADMIN_PASSWORD = 'Admin@12345'

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

// Non-cryptographic fallback only for insecure origins where WebCrypto is unavailable (http on LAN).
function fallbackHash(str: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16)
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder()
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100_000, hash: 'SHA-256' },
      key,
      256,
    )
    return 'p1:' + hex(bits)
  }
  return 'f1:' + fallbackHash(salt + '|' + password)
}

function makeSalt(): string {
  const a = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(a)
  else for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256)
  return hex(a.buffer)
}

export const loadUsers = (): User[] => read<User[]>('users', [])
export const saveUsers = (u: User[]) => write('users', u)

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateCredentials(
  name: string | null,
  email: string,
  password: string | null,
): 'name' | 'email' | 'password' | null {
  if (name !== null && (name.trim().length < 2 || name.trim().length > 40)) return 'name'
  if (!EMAIL_RE.test(email.trim()) || email.length > 120) return 'email'
  if (password !== null && (password.length < 8 || password.length > 128)) return 'password'
  return null
}

export async function ensureAdmin(): Promise<void> {
  const users = loadUsers()
  if (users.some((u) => u.role === 'admin')) return
  const salt = makeSalt()
  users.push({
    id: uid(),
    name: 'Admin',
    email: DEFAULT_ADMIN_EMAIL,
    salt,
    hash: await hashPassword(DEFAULT_ADMIN_PASSWORD, salt),
    role: 'admin',
    createdAt: Date.now(),
    defaultPw: true,
  })
  saveUsers(users)
}

export async function createUser(name: string, email: string, password: string): Promise<User | 'exists'> {
  const users = loadUsers()
  const e = email.trim().toLowerCase()
  if (users.some((u) => u.email === e)) return 'exists'
  const salt = makeSalt()
  const user: User = {
    id: uid(),
    name: name.trim(),
    email: e,
    salt,
    hash: await hashPassword(password, salt),
    role: 'user', // admin role can never be self-assigned through registration
    createdAt: Date.now(),
  }
  users.push(user)
  saveUsers(users)
  return user
}

export async function verifyLogin(email: string, password: string): Promise<User | null> {
  const e = email.trim().toLowerCase()
  const user = loadUsers().find((u) => u.email === e)
  if (!user) {
    await hashPassword(password, 'x') // keep timing similar
    return null
  }
  const h = await hashPassword(password, user.salt)
  return h === user.hash ? user : null
}

export async function setPassword(userId: string, password: string): Promise<void> {
  const users = loadUsers()
  const u = users.find((x) => x.id === userId)
  if (!u) return
  u.salt = makeSalt()
  u.hash = await hashPassword(password, u.salt)
  delete u.defaultPw
  saveUsers(users)
}
