import { createSession, hashPassword, requireSessionUser, verifyPassword } from '../../utils/auth'
import { useDatabase } from '../../utils/database'
import { enforceAuthRateLimit } from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  enforceAuthRateLimit(event)
  const user = await requireSessionUser(event)
  const body = await readBody<{ currentPassword?: string, newPassword?: string }>(event)
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : ''
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : ''

  if (!verifyPassword(currentPassword, user.password_hash)) {
    throw createError({ statusCode: 400, statusMessage: 'Your current password is incorrect.' })
  }
  if (newPassword.length < 10 || newPassword.length > 128) {
    throw createError({ statusCode: 400, statusMessage: 'Use a new password between 10 and 128 characters.' })
  }
  if (verifyPassword(newPassword, user.password_hash)) {
    throw createError({ statusCode: 400, statusMessage: 'Choose a new password different from your current one.' })
  }

  const database = await useDatabase()
  await database.batch([
    { sql: 'UPDATE users SET password_hash = ? WHERE id = ?', args: [hashPassword(newPassword), user.id] },
    { sql: 'DELETE FROM sessions WHERE user_id = ?', args: [user.id] }
  ], 'write')
  await createSession(event, user.id)
  return { ok: true }
})
