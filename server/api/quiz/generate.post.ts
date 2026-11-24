import { bibleBooks } from '../../../app/data/bibleBooks'
import type { BibleBookData, BibleChapterItem } from '../../../app/types/bible'
import type { BibleQuiz, QuizQuestion } from '../../../app/data/learning'
import { enforceQuizGenerationRateLimit } from '../../utils/rate-limit'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

type Difficulty = 'Easy' | 'Medium' | 'Hard'
type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
}

const cache = new Map<string, { quiz: BibleQuiz, expiresAt: number }>()
const allowedDifficulties = new Set<Difficulty>(['Easy', 'Medium', 'Hard'])

const shuffle = <T>(items: T[]) => {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[target]] = [copy[target]!, copy[index]!]
  }
  return copy
}

const formatChapter = (items: BibleChapterItem[], characterLimit = 4200) => {
  let output = ''
  for (const item of items) {
    const line = item.type === 'verse' ? `[${item.number}] ${item.text}` : `\n${item.text}`
    if (output.length + line.length > characterLimit) break
    output += `${line}\n`
  }
  return output.trim()
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const validateQuestions = (input: unknown, book: string, chapters: number[]): QuizQuestion[] => {
  if (!Array.isArray(input)) return []
  const allowedChapters = new Set(chapters.map(String))
  const referencePattern = new RegExp(`^${escapeRegExp(book)}\\s+(\\d+)(?::|$)`, 'i')
  const seen = new Set<string>()

  return input.flatMap((candidate): QuizQuestion[] => {
    if (!candidate || typeof candidate !== 'object') return []
    const question = String((candidate as any).question ?? '').trim()
    const answers: string[] = Array.isArray((candidate as any).answers) ? (candidate as any).answers.map((answer: unknown) => String(answer).trim()) : []
    const correct = Number((candidate as any).correct)
    const explanation = String((candidate as any).explanation ?? '').trim()
    const reference = String((candidate as any).reference ?? '').trim()
    const referenceMatch = reference.match(referencePattern)
    const normalized = question.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

    if (question.length < 12 || question.length > 220 || seen.has(normalized)) return []
    if (answers.length !== 4 || answers.some(answer => answer.length < 1 || answer.length > 120)) return []
    if (new Set(answers.map(answer => answer.toLowerCase())).size !== 4) return []
    if (!Number.isInteger(correct) || correct < 0 || correct > 3) return []
    if (explanation.length < 20 || explanation.length > 420) return []
    if (!referenceMatch || !allowedChapters.has(referenceMatch[1]!)) return []

    seen.add(normalized)
    return [{ question, answers, correct, explanation, reference }]
  }).slice(0, 5)
}

export default defineEventHandler(async (event) => {
  enforceQuizGenerationRateLimit(event)
  const config = useRuntimeConfig(event)
  if (!config.geminiApiKey) {
    throw createError({ statusCode: 503, statusMessage: 'AI quiz generation is ready but not connected. Add GEMINI_API_KEY to your local .env file.' })
  }

  const body = await readBody<{ bookId?: string, difficulty?: string }>(event)
  const bookId = String(body.bookId ?? '').toUpperCase()
  const difficulty = (allowedDifficulties.has(body.difficulty as Difficulty) ? body.difficulty : 'Medium') as Difficulty
  const book = bibleBooks.find(item => item.id === bookId)
  if (!book) throw createError({ statusCode: 400, statusMessage: 'Choose a valid Bible book.' })
  let bookData: BibleBookData
  try {
    const passagePath = join(process.cwd(), 'public', 'data', 'webp', `${book.id}.json`)
    bookData = JSON.parse(await readFile(passagePath, 'utf8')) as BibleBookData
  } catch {
    throw createError({ statusCode: 500, statusMessage: 'The selected Bible passage data could not be loaded.' })
  }
  const availableChapters = Object.keys(bookData.chapters).map(Number).filter(Number.isInteger)
  const selectedChapters = shuffle(availableChapters).slice(0, Math.min(3, availableChapters.length)).sort((a, b) => a - b)
  const cacheKey = `${book.id}:${difficulty}:${selectedChapters.join('-')}`
  const cached = cache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return { quiz: cached.quiz, cached: true }

  const passages = selectedChapters.map((chapter) => {
    const text = formatChapter(bookData.chapters[String(chapter)] ?? [])
    return `\n--- ${book.name} ${chapter} ---\n${text}`
  }).join('\n')

  const prompt = `You create accurate Bible study quizzes for BibleConnect.

Create exactly 5 ${difficulty.toLowerCase()} multiple-choice questions using ONLY the supplied WEBP Bible passages. Do not use outside knowledge, denominational interpretation, or information that is not directly stated in the text.

Rules:
- Each question must have exactly 4 distinct answer choices.
- Exactly one choice must be correct.
- "correct" is the zero-based index of the correct answer (0, 1, 2, or 3).
- Every explanation must briefly state why the answer is correct from the passage.
- Every reference must begin with "${book.name}" and cite one supplied chapter, preferably a verse (example: "${book.name} ${selectedChapters[0]}:3").
- Keep wording clear for a general audience.
- Avoid trick questions and avoid "all of the above".

SUPPLIED PASSAGES:${passages}`

  let response: GeminiResponse
  try {
    response = await $fetch<GeminiResponse>(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(String(config.geminiModel))}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': String(config.geminiApiKey) },
      signal: AbortSignal.timeout(35_000),
      body: {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 3200,
          responseMimeType: 'application/json',
          responseJsonSchema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: { type: 'string' },
                    answers: { type: 'array', items: { type: 'string' } },
                    correct: { type: 'integer' },
                    explanation: { type: 'string' },
                    reference: { type: 'string' }
                  },
                  required: ['question', 'answers', 'correct', 'explanation', 'reference']
                }
              }
            },
            required: ['questions']
          }
        }
      }
    })
  } catch (error: any) {
    const status = Number(error?.statusCode || error?.response?.status || 0)
    if (status === 429) throw createError({ statusCode: 429, statusMessage: 'The free Gemini quota is temporarily busy or exhausted. Please try again later.' })
    throw createError({ statusCode: 502, statusMessage: 'Gemini could not create a quiz right now. Please try again later.' })
  }

  const text = response.candidates?.[0]?.content?.parts?.map(part => part.text ?? '').join('').trim()
  if (!text) throw createError({ statusCode: 502, statusMessage: 'Gemini returned an empty quiz. Please try again.' })

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Gemini returned a quiz that could not be safely validated.' })
  }

  const questions = validateQuestions((parsed as any)?.questions, book.name, selectedChapters)
  if (questions.length !== 5) throw createError({ statusCode: 502, statusMessage: 'The generated questions did not pass BibleConnect’s accuracy checks. Please try again.' })

  const quiz: BibleQuiz = {
    id: `ai-${book.id}-${Date.now()}`,
    title: `${book.name} discovery`,
    description: `A passage-grounded quiz from ${book.name}, generated with Gemini.`,
    difficulty,
    questions
  }
  cache.set(cacheKey, { quiz, expiresAt: Date.now() + 12 * 60 * 60 * 1000 })
  return { quiz, cached: false }
})
