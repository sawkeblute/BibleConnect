import type { DatabaseUser } from '../../utils/database'
import { useDatabase } from '../../utils/database'
import { createSession, normalizeEmail, publicUser, verifyPassword } from '../../utils/auth'
import { enforceAuthRateLimit } from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  enforceAuthRateLimit(event)
  const body = await readBody<{ email?: string, password?: string }>(event)
  const email = normalizeEmail(body.email ?? '')
  const password = body.password ?? ''
  const database = await useDatabase()
  const result = await database.execute({ sql: 'SELECT * FROM users WHERE email = ?', args: [email] })
  const user = result.rows[0] as unknown as DatabaseUser | undefined

  if (!user || !verifyPassword(password, user.password_hash)) {
    throw createError({ statusCode: 401, statusMessage: 'That email and password do not match an account.' })
  }
  await createSession(event, user.id)
  return { user: publicUser(user) }
})
