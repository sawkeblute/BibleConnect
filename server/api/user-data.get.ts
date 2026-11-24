import { requireSessionUser } from '../utils/auth'
import { useDatabase } from '../utils/database'
import { emptyPersonalData, sanitizePersonalData } from '../utils/personal-data'

export default defineEventHandler((event) => {
  const user = requireSessionUser(event)
  const row = useDatabase().prepare('SELECT payload, updated_at FROM user_data WHERE user_id = ?').get(user.id) as { payload: string, updated_at: string } | undefined
  if (!row) return { data: emptyPersonalData(), updatedAt: null }
  try {
    return { data: sanitizePersonalData(JSON.parse(row.payload)), updatedAt: row.updated_at }
  } catch {
    return { data: emptyPersonalData(), updatedAt: row.updated_at }
  }
})
