import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { deleteCookie, getCookie, setCookie } from 'h3'
import type { DatabaseUser } from './database'
import { useDatabase } from './database'

const cookieName = 'bibleconnect_session'
const sessionDuration = 60 * 60 * 24 * 30

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export const hashPassword = (password: string) => {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export const verifyPassword = (password: string, stored: string) => {
  const [salt, expectedHex] = stored.split(':')
  if (!salt || !expectedHex) return false
  const actual = scryptSync(password, salt, 64)
  const expected = Buffer.from(expectedHex, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export const publicUser = (user: DatabaseUser) => ({ id: user.id, email: user.email, name: user.name, role: user.role })

export const createSession = (event: H3Event, userId: string) => {
  const token = randomBytes(32).toString('base64url')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + sessionDuration * 1000)
  useDatabase().prepare('INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(randomUUID(), userId, hashToken(token), expiresAt.toISOString(), now.toISOString())
  setCookie(event, cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: sessionDuration
  })
}

export const clearAccountSession = (event: H3Event) => {
  const token = getCookie(event, cookieName)
  if (token) useDatabase().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
  deleteCookie(event, cookieName, { path: '/' })
}

export const getSessionUser = (event: H3Event) => {
  const token = getCookie(event, cookieName)
  if (!token) return null
  const database = useDatabase()
  const user = database.prepare(`
    SELECT users.* FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(hashToken(token), new Date().toISOString()) as DatabaseUser | undefined
  if (!user) deleteCookie(event, cookieName, { path: '/' })
  return user ?? null
}

export const requireSessionUser = (event: H3Event) => {
  const user = getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Please sign in to continue.' })
  return user
}
