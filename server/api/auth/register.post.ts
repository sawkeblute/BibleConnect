import { randomUUID } from 'node:crypto'
import type { DatabaseUser } from '../../utils/database'
import { useDatabase } from '../../utils/database'
import { createSession, hashPassword, normalizeEmail, publicUser } from '../../utils/auth'
import { emptyPersonalData } from '../../utils/personal-data'
import { enforceAuthRateLimit } from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  enforceAuthRateLimit(event)
  const body = await readBody<{ name?: string, email?: string, password?: string }>(event)
  const name = body.name?.trim() ?? ''
  const email = normalizeEmail(body.email ?? '')
  const password = body.password ?? ''

  if (name.length < 2 || name.length > 60) throw createError({ statusCode: 400, statusMessage: 'Enter a name between 2 and 60 characters.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw createError({ statusCode: 400, statusMessage: 'Enter a valid email address.' })
  if (password.length < 10 || password.length > 128) throw createError({ statusCode: 400, statusMessage: 'Use a password with at least 10 characters.' })

  const database = useDatabase()
  if (database.prepare('SELECT id FROM users WHERE email = ?').get(email)) throw createError({ statusCode: 409, statusMessage: 'An account already exists for that email.' })

  const user: DatabaseUser = { id: randomUUID(), email, name, password_hash: hashPassword(password), role: 'user', created_at: new Date().toISOString() }
  database.prepare('INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(user.id, user.email, user.name, user.password_hash, user.role, user.created_at)
  database.prepare('INSERT INTO user_data (user_id, payload, updated_at) VALUES (?, ?, ?)')
    .run(user.id, JSON.stringify(emptyPersonalData()), user.created_at)
  createSession(event, user.id)
  return { user: publicUser(user) }
})
