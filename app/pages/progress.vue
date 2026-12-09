<script setup lang="ts">
import { bibleBooks } from '~/data/bibleBooks'
definePageMeta({ title: 'My progress' })
const { data, initialize } = usePersonalData()
const { user } = useAuth()
const localDay = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
const today = ref('')
const activities = computed(() => data.value.readingActivity ?? [])
const scheduled = computed(() => data.value.scheduledReadings ?? [])
const chaptersRead = computed(() => new Set(activities.value.map(item => `${item.bookId}-${item.chapter}`)).size)
const completedReadings = computed(() => scheduled.value.filter(item => item.completedAt).length)
const nextReading = computed(() => [...scheduled.value].filter(item => !item.completedAt).sort((a, b) => a.date.localeCompare(b.date))[0] ?? null)
const nextBookName = computed(() => bibleBooks.find(book => book.id === nextReading.value?.bookId)?.name ?? nextReading.value?.bookId)
const quizAverage = computed(() => data.value.quizAttempts.length ? Math.round(data.value.quizAttempts.reduce((sum, item) => sum + item.score / item.total * 100, 0) / data.value.quizAttempts.length) : null)
const readingDays = computed(() => new Set(activities.value.map(item => localDay(new Date(item.readAt)))))
const streak = computed(() => {
  if (!today.value) return 0
  const cursor = new Date(`${today.value}T12:00:00`)
  if (!readingDays.value.has(localDay(cursor))) cursor.setDate(cursor.getDate() - 1)
  let count = 0
  while (readingDays.value.has(localDay(cursor))) { count += 1; cursor.setDate(cursor.getDate() - 1) }
  return count
})
const week = computed(() => {
  if (!today.value) return []
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(`${today.value}T12:00:00`)
    day.setDate(day.getDate() - (6 - index))
    const key = localDay(day)
    return { key, label: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(day), count: activities.value.filter(item => localDay(new Date(item.readAt)) === key).length }
  })
})
const weekTotal = computed(() => week.value.reduce((sum, day) => sum + day.count, 0))
const maxDay = computed(() => Math.max(1, ...week.value.map(day => day.count)))
const formatDate = (value: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value))
const formatScheduleDate = (value: string) => new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(`${value}T12:00:00`))
onMounted(() => { initialize(); today.value = localDay(new Date()) })
</script>

<template>
  <div class="progress-page page-wrap">
    <div class="page-heading">
      <div><div class="eyebrow">YOUR READING JOURNEY</div><h1>Every step <em>counts.</em></h1><p>See what you’ve explored and choose where to go next.</p></div>
      <NuxtLink class="heading-action" to="/read">Open the Bible <span aria-hidden="true">→</span></NuxtLink>
    </div>
    <p class="privacy-note">{{ user ? 'Your activity is available with your account.' : 'Reading as a guest? Your progress stays on this device.' }}</p>

    <section class="stats-grid" aria-label="Progress summary">
      <article class="stat-card surface"><span>CHAPTERS OPENED</span><strong>{{ chaptersRead }}</strong><p>Unique chapters you’ve visited</p></article>
      <article class="stat-card surface"><span>READING STREAK</span><strong>{{ streak }} <small>{{ streak === 1 ? 'day' : 'days' }}</small></strong><p>Consecutive reading days</p></article>
      <article class="stat-card surface"><span>SCHEDULE COMPLETE</span><strong>{{ completedReadings }}<small> / {{ scheduled.length }}</small></strong><p>Readings you marked complete</p></article>
      <article class="stat-card surface"><span>QUIZ AVERAGE</span><strong>{{ quizAverage === null ? '—' : `${quizAverage}%` }}</strong><p>{{ data.quizAttempts.length ? `Across ${data.quizAttempts.length} ${data.quizAttempts.length === 1 ? 'quiz' : 'quizzes'}` : 'Take a quiz to begin' }}</p></article>
    </section>

    <div class="content-grid">
      <section class="week-card surface" aria-labelledby="week-heading">
        <div class="card-head"><div><span class="section-label">LAST 7 DAYS</span><h2 id="week-heading">Your reading rhythm</h2></div><b>{{ weekTotal }} {{ weekTotal === 1 ? 'chapter' : 'chapters' }}</b></div>
        <p class="section-copy">Each bar shows chapters opened that day. A quiet day is okay—you can begin again anytime.</p>
        <div class="week-chart" role="img" :aria-label="`Reading activity over the last seven days: ${week.map(day => `${day.label} ${day.count}`).join(', ')}`">
          <div v-for="day in week" :key="day.key" class="chart-day"><span class="bar-track"><i :style="{ height: `${day.count ? Math.max(16, day.count / maxDay * 100) : 0}%` }"></i></span><b>{{ day.count }}</b><small>{{ day.label }}</small></div>
        </div>
        <div v-if="!weekTotal" class="chart-empty">Open any chapter to see your first reading day here.</div>
      </section>

      <section class="next-card surface" aria-labelledby="next-heading">
        <span class="section-label">YOUR NEXT STEP</span>
        <template v-if="nextReading">
          <h2 id="next-heading">{{ nextReading.title }}</h2>
          <p>{{ formatScheduleDate(nextReading.date) }} · {{ nextBookName }} {{ nextReading.chapter }}</p>
          <NuxtLink class="primary-button" :to="{ path: '/read', query: { book: nextReading.bookId, chapter: nextReading.chapter } }">Read chapter →</NuxtLink>
          <NuxtLink class="secondary-link" to="/study">Manage your schedule</NuxtLink>
        </template>
        <template v-else>
          <h2 id="next-heading">Choose your own pace.</h2>
          <p>Pick a date and passage for your next reading. You’re in control of your schedule.</p>
          <NuxtLink class="primary-button" to="/study">Plan a reading →</NuxtLink>
        </template>
      </section>
    </div>

    <div class="content-grid lower-grid">
      <section class="recent-card surface" aria-labelledby="recent-heading"><div class="card-head"><div><span class="section-label">RECENT ACTIVITY</span><h2 id="recent-heading">Chapters you opened</h2></div><NuxtLink to="/read">Keep reading →</NuxtLink></div>
        <div v-if="activities.length" class="recent-list"><NuxtLink v-for="activity in activities.slice(0, 5)" :key="activity.id" :to="{ path: '/read', query: { book: activity.bookId, chapter: activity.chapter } }"><span class="row-mark" aria-hidden="true">↗</span><span><strong>{{ activity.book }} {{ activity.chapter }}</strong><small>Opened {{ formatDate(activity.readAt) }}</small></span><span aria-hidden="true">→</span></NuxtLink></div>
        <div v-else class="empty-state"><p>No chapters yet. Open the Bible and start anywhere.</p><NuxtLink to="/read">Start reading →</NuxtLink></div>
      </section>
      <section class="recent-card surface" aria-labelledby="quiz-heading"><div class="card-head"><div><span class="section-label">KEEP LEARNING</span><h2 id="quiz-heading">Your quizzes</h2></div><NuxtLink to="/quiz">Explore quizzes →</NuxtLink></div>
        <div v-if="data.quizAttempts.length" class="recent-list"><div v-for="attempt in data.quizAttempts.slice(0, 3)" :key="attempt.id" class="quiz-row"><span class="row-mark" aria-hidden="true">✓</span><span><strong>{{ attempt.title }}</strong><small>{{ formatDate(attempt.completedAt) }}</small></span><b>{{ attempt.score }}/{{ attempt.total }}</b></div></div>
        <div v-else class="empty-state"><p>Your quiz results will appear here after your first quiz.</p><NuxtLink to="/quiz">Try a quiz →</NuxtLink></div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.progress-page { width: min(1100px, calc(100% - 72px)); }
.page-heading { display: flex; align-items: end; justify-content: space-between; gap: 24px; }.page-heading h1 { margin: 12px 0 6px; font-size: clamp(38px, 4vw, 52px); }.page-heading p { margin: 0; color: var(--muted); font-size: 15px; }
.heading-action, .secondary-link { color: var(--accent-bright); font-size: 13px; font-weight: 700; white-space: nowrap; }.heading-action { padding: 10px 0; }.heading-action span { margin-left: 6px; }
.privacy-note { margin: 14px 0 0; color: var(--muted); font-size: 12px; }
.stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 24px; }.stat-card { min-height: 160px; padding: 21px; }.stat-card > span, .section-label { color: var(--accent-bright); font-size: 11px; font-weight: 800; letter-spacing: 1px; }.stat-card strong { display: block; margin: 16px 0 5px; font: 500 38px/1 var(--serif); font-variant-numeric: tabular-nums; }.stat-card strong small { color: var(--muted); font: 500 16px var(--sans); }.stat-card p { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.45; }
.content-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(260px, .8fr); gap: 12px; margin-top: 12px; }.week-card, .next-card, .recent-card { padding: 22px; }.card-head { display: flex; align-items: start; justify-content: space-between; gap: 12px; }.card-head h2, .next-card h2 { margin: 6px 0 0; font: 500 24px/1.2 var(--serif); }.card-head > b { padding: 6px 9px; border-radius: 20px; background: var(--accent-soft); color: var(--accent-bright); font-size: 12px; white-space: nowrap; }.card-head > a { color: var(--accent-bright); font-size: 12px; font-weight: 700; white-space: nowrap; }
.section-copy { margin: 9px 0 0; color: var(--muted); font-size: 13px; }.week-chart { height: 170px; display: grid; grid-template-columns: repeat(7, 1fr); align-items: end; gap: 12px; padding-top: 12px; }.chart-day { height: 100%; display: grid; grid-template-rows: minmax(0, 1fr) 20px 22px; justify-items: center; align-items: end; gap: 4px; }.bar-track { width: min(100%, 34px); height: 100%; display: flex; align-items: end; border-radius: 6px; background: var(--surface-2); overflow: hidden; }.bar-track i { width: 100%; display: block; border-radius: 6px; background: var(--accent); }.chart-day b { color: var(--text); font-size: 12px; font-weight: 700; }.chart-day small { color: var(--muted); font-size: 11px; }.chart-empty { margin-top: 8px; color: var(--muted); font-size: 12px; }
.next-card { display: flex; flex-direction: column; align-items: start; background: radial-gradient(circle at 95% 10%, var(--accent-soft), transparent 55%), var(--surface); }.next-card h2 { margin-top: 20px; font-size: 29px; }.next-card p { margin: 12px 0 22px; color: var(--muted); font-size: 14px; line-height: 1.6; }.next-card .primary-button { min-height: 43px; margin-top: auto; }.next-card .secondary-link { margin-top: 14px; }
.lower-grid { grid-template-columns: 1fr 1fr; margin-bottom: 24px; }.recent-card { min-height: 225px; }.recent-list { margin-top: 16px; }.recent-list > a, .quiz-row { min-height: 59px; display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; align-items: center; gap: 10px; border-top: 1px solid var(--line); }.recent-list > a:hover { color: var(--accent-bright); }.row-mark { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 8px; background: var(--accent-soft); color: var(--accent-bright); }.recent-list strong, .recent-list small { display: block; }.recent-list strong { font-size: 13px; }.recent-list small { color: var(--muted); font-size: 11px; }.quiz-row > b { color: var(--accent-bright); font-size: 13px; }.empty-state { display: grid; align-content: center; gap: 10px; min-height: 140px; }.empty-state p { max-width: 280px; margin: 0; color: var(--muted); font-size: 14px; }.empty-state a { color: var(--accent-bright); font-size: 13px; font-weight: 700; }
@media (max-width: 950px) { .progress-page { width: calc(100% - 36px); }.stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }.content-grid, .lower-grid { grid-template-columns: 1fr; }.next-card { min-height: 230px; } }
@media (max-width: 520px) { .progress-page { width: calc(100% - 24px); }.page-heading { align-items: start; flex-direction: column; gap: 4px; }.stats-grid { gap: 8px; }.stat-card { min-height: 140px; padding: 15px; }.stat-card strong { font-size: 31px; }.week-card, .next-card, .recent-card { padding: 17px; }.week-chart { gap: 7px; }.card-head { align-items: start; flex-wrap: wrap; }.card-head h2 { font-size: 22px; } }
@media (max-width: 350px) { .stats-grid { grid-template-columns: 1fr; }.stat-card { min-height: 110px; }.week-chart { gap: 4px; } }
</style>
