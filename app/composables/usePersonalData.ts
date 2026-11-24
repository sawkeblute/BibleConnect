export interface SavedVerse {
  key: string
  bookId: string
  book: string
  chapter: number
  verse: string
  text: string
  savedAt: string
}

export interface ReaderNote {
  id: string
  text: string
  reference: string
  createdAt: string
}

export interface QuizAttempt {
  id: string
  quizId: string
  title: string
  score: number
  total: number
  completedAt: string
}

export interface ReadingActivity {
  id: string
  bookId: string
  book: string
  chapter: number
  readAt: string
}

export interface PersonalData {
  savedVerses: SavedVerse[]
  notes: ReaderNote[]
  quizAttempts: QuizAttempt[]
  planProgress: Record<string, string[]>
  readingActivity: ReadingActivity[]
}

const emptyData = (): PersonalData => ({ savedVerses: [], notes: [], quizAttempts: [], planProgress: {}, readingActivity: [] })
const storageKey = 'bibleconnect-personal-data-v1'
let syncTimer: ReturnType<typeof setTimeout> | undefined

export const usePersonalData = () => {
  const data = useState<PersonalData>('personal-data', emptyData)
  const initialized = useState('personal-data-initialized', () => false)

  const persist = () => {
    if (!import.meta.client) return
    localStorage.setItem(storageKey, JSON.stringify(data.value))
    if (syncTimer) clearTimeout(syncTimer)
    syncTimer = setTimeout(async () => {
      const { user } = useAuth()
      if (user.value) await $fetch('/api/user-data', { method: 'PUT', body: data.value }).catch(() => undefined)
    }, 700)
  }

  const initialize = () => {
    if (!import.meta.client || initialized.value) return
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || 'null') as Partial<PersonalData> | null
      if (stored) data.value = { ...emptyData(), ...stored }
    } catch {
      data.value = emptyData()
    }
    initialized.value = true
  }

  const isVerseSaved = (key: string) => data.value.savedVerses.some(verse => verse.key === key)
  const toggleSavedVerse = (verse: SavedVerse) => {
    data.value.savedVerses = isVerseSaved(verse.key)
      ? data.value.savedVerses.filter(item => item.key !== verse.key)
      : [verse, ...data.value.savedVerses]
    persist()
  }
  const removeSavedVerse = (key: string) => {
    data.value.savedVerses = data.value.savedVerses.filter(verse => verse.key !== key)
    persist()
  }
  const addNote = (text: string, reference = '') => {
    data.value.notes.unshift({ id: crypto.randomUUID(), text, reference, createdAt: new Date().toISOString() })
    persist()
  }
  const removeNote = (id: string) => {
    data.value.notes = data.value.notes.filter(note => note.id !== id)
    persist()
  }
  const recordQuiz = (attempt: Omit<QuizAttempt, 'id' | 'completedAt'>) => {
    data.value.quizAttempts.unshift({ ...attempt, id: crypto.randomUUID(), completedAt: new Date().toISOString() })
    persist()
  }
  const togglePlanDay = (planId: string, dayId: string) => {
    const completed = data.value.planProgress[planId] ?? []
    data.value.planProgress[planId] = completed.includes(dayId) ? completed.filter(id => id !== dayId) : [...completed, dayId]
    persist()
  }
  const resetPlan = (planId: string) => {
    data.value.planProgress[planId] = []
    persist()
  }
  const recordReading = (bookId: string, book: string, chapter: number) => {
    const today = new Date().toISOString().slice(0, 10)
    const id = `${today}-${bookId}-${chapter}`
    if (data.value.readingActivity.some(activity => activity.id === id)) return
    data.value.readingActivity.unshift({ id, bookId, book, chapter, readAt: new Date().toISOString() })
    data.value.readingActivity = data.value.readingActivity.slice(0, 120)
    persist()
  }

  const replaceData = (replacement: PersonalData) => {
    data.value = { ...emptyData(), ...replacement }
    persist()
  }

  const clearData = () => {
    if (syncTimer) clearTimeout(syncTimer)
    data.value = emptyData()
    if (import.meta.client) localStorage.removeItem(storageKey)
  }

  const syncNow = async () => {
    if (syncTimer) clearTimeout(syncTimer)
    if (import.meta.client) localStorage.setItem(storageKey, JSON.stringify(data.value))
    await $fetch('/api/user-data', { method: 'PUT', body: data.value })
  }

  return { data, initialize, isVerseSaved, toggleSavedVerse, removeSavedVerse, addNote, removeNote, recordQuiz, togglePlanDay, resetPlan, recordReading, replaceData, clearData, syncNow }
}
