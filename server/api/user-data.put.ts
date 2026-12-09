import { requireSessionUser } from '../utils/auth'
import { useDatabase } from '../utils/database'
import { sanitizePersonalData } from '../utils/personal-data'

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event)
  const raw = await readBody<unknown>(event)
  const payload = JSON.stringify(sanitizePersonalData(raw))
  if (Buffer.byteLength(payload, 'utf8') > 1_000_000) throw createError({ statusCode: 413, statusMessage: 'Account data is too large to sync.' })
  const updatedAt = new Date().toISOString()
  const database = await useDatabase()
  await database.execute({ sql: `
    INSERT INTO user_data (user_id, payload, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
  `, args: [user.id, payload, updatedAt] })
  return { ok: true, updatedAt }
})
