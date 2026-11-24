import type { H3Event } from 'h3'
import { getRequestIP } from 'h3'

const attempts = new Map<string, { count: number, resetAt: number }>()
const quizAttempts = new Map<string, { count: number, resetAt: number }>()
const windowMs = 15 * 60 * 1000
const maximumAttempts = 12

export const enforceAuthRateLimit = (event: H3Event) => {
  const now = Date.now()
  const key = `${getRequestIP(event, { xForwardedFor: true }) || 'unknown'}:${event.path}`
  const current = attempts.get(key)
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs })
    return
  }
  current.count += 1
  if (current.count > maximumAttempts) throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please wait a few minutes and try again.' })
}

export const enforceQuizGenerationRateLimit = (event: H3Event) => {
  const now = Date.now()
  const key = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const current = quizAttempts.get(key)
  if (!current || current.resetAt <= now) {
    quizAttempts.set(key, { count: 1, resetAt: now + windowMs })
    return
  }
  current.count += 1
  if (current.count > 6) throw createError({ statusCode: 429, statusMessage: 'You have created several quizzes recently. Please wait a few minutes before generating another.' })
}
