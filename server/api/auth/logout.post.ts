import { clearAccountSession } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  await clearAccountSession(event)
  return { ok: true }
})
