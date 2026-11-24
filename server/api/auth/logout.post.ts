import { clearAccountSession } from '../../utils/auth'

export default defineEventHandler((event) => {
  clearAccountSession(event)
  return { ok: true }
})
