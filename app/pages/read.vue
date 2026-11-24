<script setup lang="ts">
import { bibleBooks, newTestamentBooks, oldTestamentBooks, type Testament } from '~/data/bibleBooks'
import type { BibleBookData, BibleVerse } from '~/types/bible'

definePageMeta({ title: 'Read the Bible' })

const route = useRoute()
const router = useRouter()
const readerScroll = ref<HTMLElement | null>(null)
const searchQuery = ref('')
const { initialize: initializePersonalData, isVerseSaved, toggleSavedVerse: updateSavedVerse, recordReading } = usePersonalData()
const bookData = shallowRef<BibleBookData | null>(null)
const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
const error = ref<string | null>(null)
const bookCache = new Map<string, BibleBookData>()
let bookRequest = 0

const requestedBook = typeof route.query.book === 'string' ? route.query.book.toUpperCase() : 'JHN'
const initialBook = bibleBooks.find(book => book.id === requestedBook) ?? bibleBooks.find(book => book.id === 'JHN')!
const requestedChapter = Number(route.query.chapter)
const initialChapter = Number.isInteger(requestedChapter) && requestedChapter > 0 ? Math.min(requestedChapter, initialBook.chapters) : 3

const selectedBookId = ref(initialBook.id)
const selectedChapter = ref(initialChapter)
const activeTestament = ref<Testament>(initialBook.testament)
const mobileView = ref<'chooser' | 'passage'>(
  route.query.book || route.query.chapter || route.query.verse ? 'passage' : 'chooser'
)
const selectedBook = computed(() => bibleBooks.find(book => book.id === selectedBookId.value) ?? bibleBooks[0]!)

const chapterItems = computed(() => bookData.value?.chapters[String(selectedChapter.value)] ?? [])
const chapterVerseCount = computed(() => chapterItems.value.filter(item => item.type === 'verse').length)
const chapterNumbers = computed(() => Array.from({ length: selectedBook.value.chapters }, (_, index) => index + 1))
const currentBookIndex = computed(() => bibleBooks.findIndex(book => book.id === selectedBookId.value))
const canGoPrevious = computed(() => currentBookIndex.value > 0 || selectedChapter.value > 1)
const canGoNext = computed(() => currentBookIndex.value < bibleBooks.length - 1 || selectedChapter.value < selectedBook.value.chapters)
const visibleBooks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (query) return bibleBooks.filter(book => book.name.toLowerCase().includes(query) || book.id.toLowerCase().includes(query))
  return activeTestament.value === 'old' ? oldTestamentBooks : newTestamentBooks
})
const targetVerse = computed(() => typeof route.query.verse === 'string' ? route.query.verse : '')

function resetVerseScroll() {
  nextTick(() => readerScroll.value?.scrollTo({ top: 0, behavior: 'smooth' }))
}

function scrollToTargetVerse() {
  if (!targetVerse.value) return
  nextTick(() => readerScroll.value?.querySelector<HTMLElement>(`[data-verse="${CSS.escape(targetVerse.value)}"]`)?.scrollIntoView({ block: 'center' }))
}

async function loadBook() {
  const id = selectedBookId.value
  const request = ++bookRequest
  error.value = null
  const cached = bookCache.get(id)
  if (cached) {
    bookData.value = cached
    status.value = 'success'
    recordReading(selectedBook.value.id, selectedBook.value.name, selectedChapter.value)
    scrollToTargetVerse()
    return
  }
  status.value = 'pending'
  try {
    const response = await fetch(`/data/webp/${id}.json`)
    if (!response.ok) throw new Error(`Bible data returned ${response.status}`)
    const data = await response.json() as BibleBookData
    if (request !== bookRequest) return
    bookCache.set(id, data)
    bookData.value = data
    status.value = 'success'
    recordReading(selectedBook.value.id, selectedBook.value.name, selectedChapter.value)
    scrollToTargetVerse()
  } catch (cause) {
    if (request !== bookRequest) return
    bookData.value = null
    status.value = 'error'
    error.value = cause instanceof Error ? cause.message : 'The Bible data could not be loaded.'
  }
}

function refresh() {
  bookCache.delete(selectedBookId.value)
  loadBook()
}

function selectBook(bookId: string) {
  const book = bibleBooks.find(item => item.id === bookId)
  if (!book) return
  activeTestament.value = book.testament
  selectedChapter.value = 1
  selectedBookId.value = book.id
  searchQuery.value = ''
  resetVerseScroll()
  mobileView.value = 'passage'
}

function selectChapter(event: Event) {
  selectedChapter.value = Number((event.target as HTMLSelectElement).value)
  resetVerseScroll()
  mobileView.value = 'passage'
}

function showMobileChooser() {
  mobileView.value = 'chooser'
  nextTick(() => window.scrollTo({ top: 0 }))
}

function moveChapter(direction: -1 | 1) {
  if (direction === -1) {
    if (selectedChapter.value > 1) selectedChapter.value -= 1
    else if (currentBookIndex.value > 0) {
      const previousBook = bibleBooks[currentBookIndex.value - 1]!
      activeTestament.value = previousBook.testament
      selectedBookId.value = previousBook.id
      selectedChapter.value = previousBook.chapters
    }
  } else if (selectedChapter.value < selectedBook.value.chapters) selectedChapter.value += 1
  else if (currentBookIndex.value < bibleBooks.length - 1) {
    const nextBook = bibleBooks[currentBookIndex.value + 1]!
    activeTestament.value = nextBook.testament
    selectedBookId.value = nextBook.id
    selectedChapter.value = 1
  }
  resetVerseScroll()
}

function verseKey(verse: BibleVerse) {
  return `${selectedBookId.value}-${selectedChapter.value}-${verse.number}`
}

function toggleSavedVerse(verse: BibleVerse) {
  const key = verseKey(verse)
  updateSavedVerse({ key, bookId: selectedBookId.value, book: selectedBook.value.name, chapter: selectedChapter.value, verse: verse.number, text: verse.text, savedAt: new Date().toISOString() })
}

watch([selectedBookId, selectedChapter], () => {
  const nextQuery = { book: selectedBookId.value, chapter: String(selectedChapter.value) }
  if (route.query.book !== nextQuery.book || route.query.chapter !== nextQuery.chapter) router.replace({ query: nextQuery })
})

watch(selectedBookId, loadBook)

watch(() => route.fullPath, () => {
  if (route.query.book || route.query.chapter || route.query.verse) {
    mobileView.value = 'passage'
  }
})

onMounted(() => {
  initializePersonalData()
  loadBook()
})
</script>

<template>
  <div class="reader-page" :class="{ 'mobile-passage': mobileView === 'passage' }">
    <header class="reader-intro">
      <div><div class="eyebrow">SCRIPTURE · AT YOUR PACE</div><h1>Read the <em>Word.</em></h1></div>
      <div class="reader-tools">
        <label><span>TRANSLATION</span><select aria-label="Bible translation"><option>WEBP · 66 books</option></select></label>
        <NuxtLink class="outline-button" to="/discover">⌕ <span>Find a verse</span></NuxtLink>
      </div>
    </header>

    <div class="reader-workspace">
      <aside class="book-panel surface" aria-label="Bible books">
        <div class="book-panel-head">
          <div class="book-heading"><strong>Choose a book</strong><span>66 books · Bible order</span></div>
          <label class="book-search"><span aria-hidden="true">⌕</span><input v-model="searchQuery" type="search" placeholder="Search books" aria-label="Search Bible books"></label>
        </div>
        <div class="testament-tabs" role="tablist" aria-label="Testament">
          <button type="button" :class="{ active: activeTestament === 'old' && !searchQuery }" @click="activeTestament = 'old'; searchQuery = ''"><span class="tab-name">Old Testament</span><span class="tab-count">39 books</span></button>
          <button type="button" :class="{ active: activeTestament === 'new' && !searchQuery }" @click="activeTestament = 'new'; searchQuery = ''"><span class="tab-name">New Testament</span><span class="tab-count">27 books</span></button>
        </div>
        <div class="book-list" role="list">
          <button v-for="book in visibleBooks" :key="book.id" type="button" class="book-item" :class="{ selected: book.id === selectedBookId }" :aria-current="book.id === selectedBookId ? 'true' : undefined" @click="selectBook(book.id)">
            <span class="book-index">{{ String(bibleBooks.indexOf(book) + 1).padStart(2, '0') }}</span><span class="book-name">{{ book.name }}</span><span class="book-chapters">{{ book.chapters }} ch.</span>
          </button>
          <p v-if="!visibleBooks.length" class="no-books">No Bible book matches “{{ searchQuery }}”.</p>
        </div>
      </aside>

      <article class="reading-panel surface" :aria-busy="status === 'pending'">
        <div class="reading-toolbar">
          <button type="button" class="mobile-book-back" aria-label="Choose another Bible book" @click="showMobileChooser">‹</button>
          <div class="chapter-title"><span>{{ selectedBook.testament === 'old' ? 'OLD TESTAMENT' : 'NEW TESTAMENT' }}</span><h2>{{ selectedBook.name }} <em>{{ selectedChapter }}</em></h2></div>
        </div>
        <div class="chapter-control" aria-label="Chapter navigation">
          <button type="button" :disabled="!canGoPrevious" aria-label="Previous chapter" @click="moveChapter(-1)">‹</button>
          <label><span>CHAPTER</span><select :value="selectedChapter" aria-label="Choose chapter" @change="selectChapter"><option v-for="chapter in chapterNumbers" :key="chapter" :value="chapter">{{ chapter }}</option></select><small>of {{ selectedBook.chapters }}</small></label>
          <button type="button" :disabled="!canGoNext" aria-label="Next chapter" @click="moveChapter(1)">›</button>
        </div>

        <div ref="readerScroll" class="verse-scroll" tabindex="0" :aria-label="`${selectedBook.name} chapter ${selectedChapter}`">
          <div v-if="status === 'idle' || status === 'pending'" class="reader-state"><i></i><p>Opening {{ selectedBook.name }} {{ selectedChapter }}…</p></div>
          <div v-else-if="error" class="reader-state error-state"><span>⌁</span><h3>This chapter could not be opened.</h3><p>Check the local Bible data and try again.</p><button class="outline-button" type="button" @click="refresh()">Try again</button></div>
          <div v-else class="scripture-copy">
            <template v-for="(item, index) in chapterItems" :key="`${item.type}-${index}`">
              <h3 v-if="item.type === 'heading'" class="passage-heading">{{ item.text }}</h3>
              <p v-else class="verse" :class="{ saved: isVerseSaved(verseKey(item)), target: targetVerse === item.number }" :data-verse="item.number"><sup>{{ item.number }}</sup><span>{{ item.text }}</span><button type="button" class="save-verse" :class="{ saved: isVerseSaved(verseKey(item)) }" :aria-label="`${isVerseSaved(verseKey(item)) ? 'Remove saved' : 'Save'} ${selectedBook.name} ${selectedChapter}:${item.number}`" :aria-pressed="isVerseSaved(verseKey(item))" @click="toggleSavedVerse(item)">{{ isVerseSaved(verseKey(item)) ? '♥' : '♡' }}</button></p>
            </template>
          </div>
        </div>

        <footer class="reader-footer"><span><b>{{ selectedBook.name }} {{ selectedChapter }}</b> · {{ chapterVerseCount }} verses</span><span>WEBP · Public domain</span><a href="https://ebible.org/details.php?id=engwebp" target="_blank" rel="noreferrer">Translation details ↗</a></footer>
      </article>
    </div>
  </div>
</template>

<style scoped>
.reader-page { height: calc(100dvh - 68px); display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 16px; width: min(1180px, calc(100% - 64px)); margin: 0 auto; padding: 22px 0 24px; overflow: hidden; }
.reader-intro { display: flex; align-items: end; justify-content: space-between; gap: 30px; }
.reader-intro h1 { margin: 7px 0 0; font-size: 32px; }
.reader-tools { display: flex; align-items: end; gap: 9px; }
.reader-tools label { display: grid; gap: 5px; }
.reader-tools label > span { color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: 1.2px; }
.reader-tools select { height: 38px; padding: 0 32px 0 11px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--text); font-size: 14px; }
.reader-tools .outline-button { height: 38px; }
.reader-workspace { min-height: 0; display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 12px; }
.book-panel, .reading-panel { min-height: 0; overflow: hidden; }
.book-panel { display: flex; flex-direction: column; }
.book-panel-head { padding: 15px 14px 13px; border-bottom: 1px solid var(--line); }
.book-heading { display: grid; gap: 2px; }
.book-panel-head strong { overflow: hidden; font: 500 18px var(--serif); text-overflow: ellipsis; white-space: nowrap; }
.book-heading span { overflow: hidden; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: .7px; text-overflow: ellipsis; text-transform: uppercase; white-space: nowrap; }
.book-search { height: 40px; display: flex; align-items: center; gap: 8px; margin-top: 11px; padding: 0 11px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface-2); color: var(--muted); }
.book-search input { min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 13px; }
.book-search input::placeholder { color: var(--muted); }
.testament-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 8px; border-bottom: 1px solid var(--line); }
.testament-tabs button { min-width: 0; height: 48px; display: grid; place-content: center; gap: 1px; padding: 0 6px; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font-weight: 600; }
.tab-name { overflow: hidden; font-size: 13px; line-height: 1.2; text-overflow: ellipsis; white-space: nowrap; }
.tab-count { color: inherit; font-size: 11px; line-height: 1.2; opacity: .72; white-space: nowrap; }
.testament-tabs button:hover { background: var(--surface-2); color: var(--text); }
.testament-tabs button.active { background: var(--accent-soft); color: var(--accent); }
.book-list { min-height: 0; flex: 1; overflow-y: auto; padding: 6px 7px 10px; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--surface-3) transparent; }
.book-item { width: 100%; min-height: 38px; display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; align-items: center; gap: 6px; padding: 0 8px; border: 0; border-radius: 7px; background: transparent; color: var(--muted); text-align: left; transition: .16s; }
.book-item:hover { background: var(--surface-2); color: var(--text); }
.book-item.selected { background: var(--accent-soft); color: var(--accent-bright); }
.book-index { font-size: 11px; font-variant-numeric: tabular-nums; opacity: .7; }
.book-name { overflow: hidden; font-size: 13px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.book-chapters { font-size: 11px; opacity: .75; }
.no-books { padding: 18px 8px; color: var(--muted); font-size: 13px; text-align: center; }
.reading-panel { display: flex; flex-direction: column; }
.reading-toolbar { min-height: 72px; display: grid; grid-template-columns: 1fr; place-items: center; padding: 10px 18px; border-bottom: 1px solid var(--line); }
.chapter-title { min-width: 0; text-align: center; }
.chapter-title > span { color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: 1.2px; }
.chapter-title h2 { margin: 3px 0 0; font: 500 23px var(--serif); white-space: nowrap; }
.chapter-title h2 em { margin-left: 4px; color: var(--accent); font-style: italic; }
.chapter-control button:disabled { cursor: default; opacity: .35; }
.mobile-book-back { display: none; }
.chapter-control { min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 9px; border-bottom: 1px solid var(--line); background: var(--surface-2); }
.chapter-control button { width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); color: var(--text); font-size: 19px; }
.chapter-control button:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
.chapter-control label { display: flex; align-items: center; gap: 7px; color: var(--muted); }
.chapter-control label > span { font-size: 11px; font-weight: 700; letter-spacing: 1px; }
.chapter-control select { height: 32px; min-width: 58px; padding: 0 7px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); color: var(--text); font-size: 14px; text-align: center; }
.chapter-control small { font-size: 12px; }
.verse-scroll { min-height: 0; flex: 1; overflow-y: auto; padding: 24px clamp(18px, 5vw, 68px) 32px; outline: none; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--surface-3) transparent; }
.verse-scroll:focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
.scripture-copy { max-width: 760px; margin: 0 auto; }
.passage-heading { margin: 22px 0 9px; color: var(--accent); font: 500 18px/1.35 var(--serif); }
.passage-heading:first-child { margin-top: 0; }
.verse { position: relative; display: grid; grid-template-columns: 28px minmax(0, 1fr) 30px; align-items: start; margin: 0; padding: 6px 5px; border-radius: 7px; color: var(--text); font: 500 18px/1.72 var(--serif); transition: background .16s; }
.verse:hover, .verse.saved { background: var(--accent-soft); }
.verse.target { background: var(--accent-soft); box-shadow: inset 3px 0 var(--accent); }
.verse sup { top: auto; padding-top: 4px; color: var(--accent); font: 700 11px var(--sans); }
.save-verse { width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); opacity: 0; transition: .16s; }
.verse:hover .save-verse, .save-verse:focus-visible, .save-verse.saved { color: var(--accent); opacity: 1; }
.reader-state { min-height: 100%; display: grid; place-items: center; align-content: center; color: var(--muted); text-align: center; }
.reader-state i { width: 9px; height: 9px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 6px var(--accent-soft); animation: pulse 1.2s ease-in-out infinite; }
.reader-state p { margin: 17px 0 0; font-size: 14px; }
.error-state span { color: var(--accent); font-size: 28px; }
.error-state h3 { margin: 10px 0 4px; font: 500 18px var(--serif); color: var(--text); }
.error-state .outline-button { margin-top: 14px; }
.reader-footer { min-height: 42px; display: flex; align-items: center; gap: 12px; padding: 0 16px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; letter-spacing: .2px; }
.reader-footer b { color: var(--text); }
.reader-footer span:nth-child(2) { margin-left: auto; }
.reader-footer a { color: var(--accent); }
@keyframes pulse { 50% { opacity: .45; transform: scale(.8); } }
@media (max-width: 980px) { .reader-page { width: calc(100% - 36px); } .reader-workspace { grid-template-columns: 250px minmax(0, 1fr); } .verse-scroll { padding-inline: 25px; } }
@media (max-width: 850px) { .reader-page { height: calc(100dvh - 68px - 68px); padding-top: 16px; } }
@media (max-width: 680px) {
  .reader-page { gap: 10px; width: calc(100% - 24px); padding: 12px 0 10px; }
  .reader-intro h1 { font-size: 25px; }
  .reader-intro .eyebrow, .reader-tools label > span { display: none; }
  .reader-tools select { width: 112px; }
  .reader-tools .outline-button { width: 38px; padding: 0; }
  .reader-tools .outline-button span { display: none; }
  .reader-workspace { grid-template-columns: minmax(0, 1fr); grid-template-rows: 226px minmax(0, 1fr); gap: 8px; }
  .reader-page:not(.mobile-passage) .reader-workspace { grid-template-rows: minmax(0, 1fr); }
  .reader-page:not(.mobile-passage) .reading-panel { display: none; }
  .reader-page.mobile-passage .reader-intro { display: none; }
  .reader-page.mobile-passage .reader-workspace { grid-template-rows: minmax(0, 1fr); }
  .reader-page.mobile-passage .book-panel { display: none; }
  .reader-page.mobile-passage .reading-panel { grid-row: 1; }
  .mobile-book-back { display: flex; align-items: center; gap: 3px; border: 0; background: transparent; color: var(--accent); font-size: 19px; }
  .mobile-book-back span { font-size: 12px; font-weight: 700; }
  .book-panel-head { display: block; padding: 8px; }
  .book-panel-head > div { display: none; }
  .book-search { width: 100%; margin: 0; }
  .testament-tabs { position: static; width: 100%; margin: 0; padding: 7px 8px; border-bottom: 1px solid var(--line); }
  .testament-tabs button { height: 45px; }
  .tab-name { overflow: visible; font-size: 12px; text-overflow: clip; }
  .book-list { padding: 6px 7px 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 2px; }
  .book-item { min-height: 34px; }
  .book-chapters { display: none; }
  .reading-toolbar { min-height: 57px; grid-template-columns: 44px minmax(0, 1fr) 44px; gap: 4px; padding: 6px 11px; }
  .mobile-passage .chapter-title { grid-column: 2; justify-self: center; }
  .chapter-title h2 { font-size: 19px; }
  .chapter-control { min-height: 44px; }
  .verse-scroll { padding: 15px 12px 22px; }
  .verse { grid-template-columns: 30px minmax(0, 1fr) 32px; font-size: 17px; line-height: 1.72; }
  .save-verse { opacity: .7; }
  .reader-footer { min-height: 36px; padding: 0 10px; }
  .reader-footer span:nth-child(2) { display: none; }
  .reader-footer a { margin-left: auto; }
}
@media (max-width: 430px) {
  .reader-page { width: calc(100% - 16px); }
  .reader-intro { gap: 10px; }
  .reader-intro h1 { font-size: 23px; }
  .reader-tools { gap: 6px; }
  .reader-tools select { width: 105px; font-size: 13px; }
  .reader-workspace { grid-template-rows: 218px minmax(0, 1fr); }
  .testament-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .book-list { grid-template-columns: 1fr; }
  .reading-toolbar { grid-template-columns: 44px minmax(0, 1fr) 44px; }
  .chapter-title h2 { font-size: 18px; }
  .chapter-control { gap: 5px; }
  .chapter-control label { gap: 5px; }
  .chapter-control label > span { display: none; }
  .verse { grid-template-columns: 25px minmax(0, 1fr) 30px; padding-inline: 2px; font-size: 16px; }
  .reader-footer { font-size: 11px; }
}
@media (max-height: 650px) and (min-width: 681px) { .reader-page { gap: 9px; padding-block: 12px; }.reader-intro h1 { font-size: 27px; }.reading-toolbar { min-height: 60px; }.chapter-control { min-height: 42px; } }
</style>
