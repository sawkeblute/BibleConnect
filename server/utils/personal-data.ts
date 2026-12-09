const emptyPersonalData = () => ({ savedVerses: [], notes: [], quizAttempts: [], planProgress: {}, readingActivity: [], scheduledReadings: [] })

export const sanitizePersonalData = (value: unknown) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return emptyPersonalData()
  const input = value as Record<string, unknown>
  return {
    savedVerses: Array.isArray(input.savedVerses) ? input.savedVerses.slice(0, 1000) : [],
    notes: Array.isArray(input.notes) ? input.notes.slice(0, 1000) : [],
    quizAttempts: Array.isArray(input.quizAttempts) ? input.quizAttempts.slice(0, 500) : [],
    planProgress: input.planProgress && typeof input.planProgress === 'object' && !Array.isArray(input.planProgress) ? input.planProgress : {},
    readingActivity: Array.isArray(input.readingActivity) ? input.readingActivity.slice(0, 500) : [],
    scheduledReadings: Array.isArray(input.scheduledReadings) ? input.scheduledReadings.slice(0, 500) : []
  }
}

export { emptyPersonalData }
