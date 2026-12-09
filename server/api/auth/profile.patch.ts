import { useDatabase } from '../../utils/database'
import { publicUser, requireSessionUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const currentUser = await requireSessionUser(event)
  const body = await readBody<{ name?: string }>(event)
  const name = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : ''

  if (name.length < 2 || name.length > 60) {
    throw createError({ statusCode: 400, statusMessage: 'Enter a name between 2 and 60 characters.' })
  }

  const database = await useDatabase()
  await database.execute({ sql: 'UPDATE users SET name = ? WHERE id = ?', args: [name, currentUser.id] })
  return { user: publicUser({ ...currentUser, name }) }
})
