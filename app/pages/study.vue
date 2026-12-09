<script setup lang="ts">
import { bibleBooks } from '~/data/bibleBooks'

definePageMeta({ title: 'Study plans' })
const { data, initialize, addScheduledReading, toggleScheduledReading, rescheduleReading, removeScheduledReading } = usePersonalData()
const bookId = ref('JHN')
const chapter = ref(1)
const date = ref('')
const title = ref('')
const editingId = ref<string | null>(null)
const editingDate = ref('')
const selectedBook = computed(() => bibleBooks.find(book => book.id === bookId.value) ?? bibleBooks[0]!)
const bookGroups = [
  { label: 'Old Testament', options: bibleBooks.filter(book => book.testament === 'old').map(book => ({ value: book.id, label: book.name })) },
  { label: 'New Testament', options: bibleBooks.filter(book => book.testament === 'new').map(book => ({ value: book.id, label: book.name })) },
]
const readings = computed(() => [...(data.value.scheduledReadings ?? [])].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)))
const completeCount = computed(() => readings.value.filter(item => item.completedAt).length)
const progress = computed(() => readings.value.length ? Math.round(completeCount.value / readings.value.length * 100) : 0)
const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}` }
function addReading() {
  const validChapter = Number(chapter.value)
  if (!date.value || !Number.isInteger(validChapter) || validChapter < 1 || validChapter > selectedBook.value.chapters) return
  addScheduledReading({ title: title.value.trim() || `${selectedBook.value.name} ${validChapter}`, bookId: selectedBook.value.id, chapter: validChapter, date: date.value })
  title.value = ''
  chapter.value = Math.min(validChapter + 1, selectedBook.value.chapters)
}
function formattedDate(value: string) { return new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T12:00:00`)) }
function startReschedule(id: string, currentDate: string) { editingId.value = id; editingDate.value = currentDate }
function selectBook(value: string) { bookId.value = value; chapter.value = 1 }
function saveReschedule(id: string) { if (!editingDate.value) return; rescheduleReading(id, editingDate.value); editingId.value = null }
onMounted(() => { initialize(); date.value = today() })
</script>

<template>
  <div class="study-page page-wrap">
    <div class="eyebrow">STUDY ON YOUR SCHEDULE</div>
    <h1>Make time for the <em>Word.</em></h1>
    <p class="welcome-copy">Choose what to read and when. Your schedule is yours to shape, and you mark each reading complete here.</p>
    <div class="study-grid">
      <section class="schedule-form surface" aria-labelledby="schedule-heading">
        <span class="section-kicker">YOUR NEXT READING</span>
        <h2 id="schedule-heading">Add to your schedule</h2>
        <p>Pick a day, a Bible book, and a chapter. Add as many readings as you like.</p>
        <form @submit.prevent="addReading">
          <label>Reading date<input v-model="date" type="date" required></label>
          <div class="field-pair">
            <div class="book-field"><span>Bible book</span><AppDropdown :model-value="bookId" :groups="bookGroups" label="Choose a Bible book" searchable @update:model-value="selectBook" /></div>
            <label>Chapter<input v-model.number="chapter" type="number" min="1" :max="selectedBook.chapters" required></label>
          </div>
          <label>Title (optional)<input v-model="title" type="text" maxlength="80" placeholder="e.g. Morning reflection"></label>
          <button class="primary-button" type="submit">Add reading <span aria-hidden="true">→</span></button>
        </form>
      </section>
      <section class="schedule-overview surface" aria-label="Schedule progress">
        <span class="section-kicker">YOUR PACE</span>
        <div class="progress-ring" :style="{ '--progress': `${progress * 3.6}deg` }"><b>{{ progress }}<small>%</small></b></div>
        <h2>{{ completeCount }} of {{ readings.length }} complete</h2>
        <p>Opening a passage records reading activity. You decide when a scheduled reading is complete.</p>
      </section>
    </div>
    <section class="schedule-list surface" aria-labelledby="readings-heading">
      <div class="list-heading"><div><span class="section-kicker">YOUR READING PATH</span><h2 id="readings-heading">Scheduled readings</h2></div><strong>{{ readings.length }} {{ readings.length === 1 ? 'reading' : 'readings' }}</strong></div>
      <div v-if="!readings.length" class="empty-state"><span aria-hidden="true">◫</span><h3>Start with a reading that fits your week.</h3><p>Your chosen dates and passages will appear here.</p></div>
      <article v-for="item in readings" :key="item.id" class="reading-item" :class="{ complete: item.completedAt }">
        <button class="check" type="button" :aria-label="`${item.completedAt ? 'Mark incomplete' : 'Mark complete'}: ${item.title}`" :aria-pressed="!!item.completedAt" @click="toggleScheduledReading(item.id)">{{ item.completedAt ? '✓' : '○' }}</button>
        <div class="reading-details"><span>{{ formattedDate(item.date) }} · {{ bibleBooks.find(book => book.id === item.bookId)?.name }} {{ item.chapter }}</span><h3>{{ item.title }}</h3></div>
        <div class="reading-actions"><NuxtLink :to="{ path: '/read', query: { book: item.bookId, chapter: item.chapter } }">Read chapter →</NuxtLink><button type="button" @click="startReschedule(item.id, item.date)">Reschedule</button><button type="button" :aria-label="`Remove ${item.title} from schedule`" @click="removeScheduledReading(item.id)">Remove</button></div>
        <form v-if="editingId === item.id" class="reschedule-form" @submit.prevent="saveReschedule(item.id)"><label>New date<input v-model="editingDate" type="date" required></label><button class="primary-button" type="submit">Save date</button><button type="button" @click="editingId = null">Cancel</button></form>
      </article>
    </section>
  </div>
</template>

<style scoped>
.study-page { width: min(1060px, calc(100% - 72px)); }
.study-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(260px, .6fr); gap: 14px; margin-top: 28px; }
.schedule-form, .schedule-overview { padding: 28px; }
.section-kicker { color: var(--accent-bright); font-size: 11px; font-weight: 800; letter-spacing: 1.2px; }
.schedule-form h2, .schedule-overview h2, .list-heading h2 { margin: 9px 0 6px; font: 500 29px/1.2 var(--serif); }
.schedule-form > p, .schedule-overview p { color: var(--muted); font-size: 14px; }
.schedule-form form { display: grid; gap: 15px; margin-top: 23px; }
.schedule-form label, .schedule-form .book-field { display: grid; gap: 6px; color: var(--text); font-size: 13px; font-weight: 700; }
.schedule-form input { width: 100%; min-height: 46px; padding: 0 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); color: var(--text); }
.book-field :deep(.dropdown-trigger) { min-height: 46px; }
.field-pair { display: grid; grid-template-columns: minmax(0, 1fr) 110px; gap: 12px; }
.schedule-form .primary-button { justify-self: start; min-height: 46px; padding-inline: 20px; }
.schedule-overview { display: flex; flex-direction: column; align-items: flex-start; background: radial-gradient(circle at 80% 20%, var(--accent-soft), transparent 50%), var(--surface); }
.progress-ring { --progress: 0deg; width: 128px; height: 128px; display: grid; place-items: center; margin: auto 0 20px; border-radius: 50%; background: radial-gradient(closest-side, var(--surface) 77%, transparent 80%), conic-gradient(var(--accent) var(--progress), var(--surface-3) 0); }
.progress-ring b { font: 500 32px var(--serif); }.progress-ring small { font: 500 15px var(--sans); }
.schedule-list { overflow: hidden; margin-top: 16px; }
.list-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 25px; border-bottom: 1px solid var(--line); }
.list-heading h2 { margin-bottom: 0; font-size: 25px; }.list-heading strong { color: var(--muted); font-size: 13px; white-space: nowrap; }
.empty-state { padding: 46px 20px; text-align: center; }.empty-state > span { color: var(--accent); font-size: 30px; }.empty-state h3 { margin: 12px 0 5px; font: 500 23px var(--serif); }.empty-state p { color: var(--muted); }
.reading-item { display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; align-items: center; gap: 14px; padding: 16px 25px; border-bottom: 1px solid var(--line); }.reading-item:last-child { border-bottom: 0; }.reading-item.complete { background: var(--accent-soft); }
.check { width: 36px; height: 36px; border: 1px solid var(--line); border-radius: 50%; background: var(--surface-2); color: var(--muted); font-size: 22px; line-height: 1; }.complete .check { border-color: var(--accent); background: var(--accent); color: white; font-size: 18px; }
.reading-details span { color: var(--accent-bright); font-size: 11px; font-weight: 700; letter-spacing: .5px; }.reading-details h3 { margin: 3px 0 0; font: 500 19px var(--serif); }.complete .reading-details h3 { text-decoration: line-through; text-decoration-color: var(--muted); }
.reading-actions { display: flex; align-items: center; gap: 16px; }.reading-actions a { color: var(--accent-bright); font-size: 13px; font-weight: 700; white-space: nowrap; }.reading-actions button { border: 0; background: none; color: var(--muted); font-size: 12px; }.reading-actions button:hover { color: var(--accent-bright); }
.reschedule-form { grid-column: 2 / -1; display: flex; align-items: end; gap: 10px; }.reschedule-form label { display: grid; gap: 4px; color: var(--muted); font-size: 12px; }.reschedule-form input { min-height: 38px; padding: 0 8px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface-2); color: var(--text); }.reschedule-form .primary-button { min-height: 38px; }.reschedule-form > button:last-child { min-height: 38px; border: 0; background: transparent; color: var(--muted); }
@media (max-width: 760px) { .study-page { width: calc(100% - 30px); }.study-grid { grid-template-columns: 1fr; }.schedule-overview { min-height: 190px; display: grid; grid-template-columns: 1fr auto; align-content: center; }.schedule-overview .progress-ring { grid-column: 2; grid-row: 1 / 4; width: 96px; height: 96px; margin: 0 0 0 15px; }.reading-item { grid-template-columns: 38px 1fr; }.reading-actions { grid-column: 2; } }
@media (max-width: 480px) { .study-page { width: calc(100% - 24px); }.schedule-form, .schedule-overview { padding: 20px; }.schedule-form h2 { font-size: 26px; }.field-pair { grid-template-columns: minmax(0, 1fr) 90px; }.list-heading { padding: 17px; }.reading-item { padding: 15px 17px; }.reading-actions { gap: 10px; flex-wrap: wrap; }.reschedule-form { flex-wrap: wrap; } }
</style>
