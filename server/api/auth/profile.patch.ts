import { useDatabase } from '../../utils/database'
import { publicUser, requireSessionUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const currentUser = requireSessionUser(event)
  const body = await readBody<{ name?: string }>(event)
  const name = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : ''

  if (name.length < 2 || name.length > 60) {
    throw createError({ statusCode: 400, statusMessage: 'Enter a name between 2 and 60 characters.' })
  }

  const database = useDatabase()
  database.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, currentUser.id)
  return { user: publicUser({ ...currentUser, name }) }
})
