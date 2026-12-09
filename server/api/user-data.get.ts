import { requireSessionUser } from '../utils/auth'
import { useDatabase } from '../utils/database'
import { emptyPersonalData, sanitizePersonalData } from '../utils/personal-data'

export default defineEventHandler(async (event) => {
  const user = await requireSessionUser(event)
  const database = await useDatabase()
  const result = await database.execute({ sql: 'SELECT payload, updated_at FROM user_data WHERE user_id = ?', args: [user.id] })
  const row = result.rows[0] as unknown as { payload: string, updated_at: string } | undefined
  if (!row) return { data: emptyPersonalData(), updatedAt: null }
  try {
    return { data: sanitizePersonalData(JSON.parse(row.payload)), updatedAt: row.updated_at }
  } catch {
    return { data: emptyPersonalData(), updatedAt: row.updated_at }
  }
})
