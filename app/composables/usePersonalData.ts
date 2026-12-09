export interface SavedVerse {
  translation?: 'webp' | 'bsb' | 'asv'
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

export interface ScheduledReading {
  id: string
  title: string
  bookId: string
  chapter: number
  date: string
  completedAt: string | null
}

export interface PersonalData {
  savedVerses: SavedVerse[]
  notes: ReaderNote[]
  quizAttempts: QuizAttempt[]
  planProgress: Record<string, string[]>
  readingActivity: ReadingActivity[]
  scheduledReadings: ScheduledReading[]
}

const emptyData = (): PersonalData => ({ savedVerses: [], notes: [], quizAttempts: [], planProgress: {}, readingActivity: [], scheduledReadings: [] })
const legacyStorageKey = 'bibleconnect-personal-data-v1'
const guestStorageKey = 'bibleconnect-personal-data-guest-v2'
const accountStorageKey = (userId: string) => `bibleconnect-personal-data-account-v2-${userId}`
let syncTimer: ReturnType<typeof setTimeout> | undefined

export const usePersonalData = () => {
  const data = useState<PersonalData>('personal-data', emptyData)
  const initialized = useState('personal-data-initialized', () => false)
  const activeOwner = useState<string | null>('personal-data-owner', () => null)

  const readStoredData = (key: string): PersonalData => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || 'null') as Partial<PersonalData> | null
      return stored ? { ...emptyData(), ...stored, scheduledReadings: Array.isArray(stored.scheduledReadings) ? stored.scheduledReadings : [] } : emptyData()
    } catch {
      return emptyData()
    }
  }

  const initialize = () => {
    if (!import.meta.client) return
    const { user, checked } = useAuth()
    if (!checked.value) return
    const owner = user.value?.id ?? null
    if (initialized.value && activeOwner.value === owner) return
    if (syncTimer) clearTimeout(syncTimer)

    const key = owner ? accountStorageKey(owner) : guestStorageKey
    const legacy = localStorage.getItem(legacyStorageKey)
    if (legacy && !localStorage.getItem(key)) localStorage.setItem(key, legacy)
    if (legacy) localStorage.removeItem(legacyStorageKey)

    data.value = readStoredData(key)
    activeOwner.value = owner
    initialized.value = true
  }

  const persist = () => {
    if (!import.meta.client) return
    const owner = activeOwner.value
    localStorage.setItem(owner ? accountStorageKey(owner) : guestStorageKey, JSON.stringify(data.value))
    if (syncTimer) clearTimeout(syncTimer)
    if (owner) syncTimer = setTimeout(async () => {
      const { user } = useAuth()
      if (user.value?.id === owner) await $fetch('/api/user-data', { method: 'PUT', body: data.value }).catch(() => undefined)
    }, 700)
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
  const addScheduledReading = (entry: Omit<ScheduledReading, 'id' | 'completedAt'>) => {
    data.value.scheduledReadings.push({ ...entry, id: crypto.randomUUID(), completedAt: null })
    persist()
  }
  const toggleScheduledReading = (id: string) => {
    data.value.scheduledReadings = data.value.scheduledReadings.map(entry => entry.id === id ? { ...entry, completedAt: entry.completedAt ? null : new Date().toISOString() } : entry)
    persist()
  }
  const rescheduleReading = (id: string, date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return
    data.value.scheduledReadings = data.value.scheduledReadings.map(entry => entry.id === id ? { ...entry, date } : entry)
    persist()
  }
  const removeScheduledReading = (id: string) => {
    data.value.scheduledReadings = data.value.scheduledReadings.filter(entry => entry.id !== id)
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
    if (import.meta.client) localStorage.removeItem(activeOwner.value ? accountStorageKey(activeOwner.value) : guestStorageKey)
  }

  const syncNow = async () => {
    if (syncTimer) clearTimeout(syncTimer)
    const { user } = useAuth()
    if (!user.value || activeOwner.value !== user.value.id) return
    if (import.meta.client) localStorage.setItem(accountStorageKey(user.value.id), JSON.stringify(data.value))
    await $fetch('/api/user-data', { method: 'PUT', body: data.value })
  }

  return { data, initialize, isVerseSaved, toggleSavedVerse, removeSavedVerse, addNote, removeNote, recordQuiz, togglePlanDay, resetPlan, addScheduledReading, toggleScheduledReading, rescheduleReading, removeScheduledReading, recordReading, replaceData, clearData, syncNow }
}
