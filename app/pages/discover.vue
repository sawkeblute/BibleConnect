<script setup lang="ts">
import { bibleBooks } from '~/data/bibleBooks'

definePageMeta({ title: 'Discover' })

type SearchRow = [bookId: string, chapter: number, verse: string, text: string]
interface SearchResult { bookId: string; book: string; chapter: number; verse: string; text: string }

const query = ref('')
const submittedQuery = ref('')
const results = ref<SearchResult[]>([])
const totalResults = ref(0)
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const searchInput = ref<HTMLInputElement | null>(null)
let searchIndex: SearchRow[] | null = null

const bookMap = new Map(bibleBooks.map(book => [book.id, book]))
const aliases = [
  ...bibleBooks.map(book => ({ label: book.name.toLowerCase(), id: book.id })),
  { label: 'psalm', id: 'PSA' }, { label: 'psalms', id: 'PSA' },
  { label: 'song of solomon', id: 'SNG' }, { label: 'songs', id: 'SNG' },
].sort((a, b) => b.label.length - a.label.length)

const topics = [
  { number: '01', title: 'Peace', caption: 'Find a moment of calm', query: 'peace' },
  { number: '02', title: 'Hope', caption: 'Look toward what is ahead', query: 'hope' },
  { number: '03', title: 'Gratitude', caption: 'Give thanks today', query: 'give thanks' },
  { number: '04', title: 'Courage', caption: 'Take the next step', query: 'do not be afraid' },
]

const searchExamples = ['John 3:16', 'peace', 'do not be afraid']

const popularPassages: SearchResult[] = [
  { bookId: 'PSA', book: 'Psalms', chapter: 23, verse: '1', text: 'The LORD is my shepherd; I shall lack nothing.' },
  { bookId: 'JHN', book: 'John', chapter: 3, verse: '16', text: 'For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.' },
  { bookId: 'PRO', book: 'Proverbs', chapter: 3, verse: '5', text: 'Trust in the LORD with all your heart, and don’t lean on your own understanding.' },
]

async function loadSearchIndex() {
  if (searchIndex) return searchIndex
  const response = await fetch('/data/bible-search.json')
  if (!response.ok) throw new Error(`Search index returned ${response.status}`)
  searchIndex = await response.json() as SearchRow[]
  return searchIndex
}

function parseReference(value: string) {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, ' ')
  for (const alias of aliases) {
    if (!normalized.startsWith(`${alias.label} `)) continue
    const remainder = normalized.slice(alias.label.length).trim()
    const match = remainder.match(/^(\d+)(?::(\d+[a-z]?(?:-\d+[a-z]?)?))?$/)
    if (match) return { bookId: alias.id, chapter: Number(match[1]), verse: match[2] }
  }
  return null
}

async function runSearch(value = query.value) {
  const term = value.trim()
  if (!term) return
  query.value = term
  submittedQuery.value = term
  status.value = 'loading'
  results.value = []
  totalResults.value = 0
  try {
    const index = await loadSearchIndex()
    const reference = parseReference(term)
    const matches: SearchResult[] = []
    let total = 0
    if (reference) {
      for (const [bookId, chapter, verse, text] of index) {
        if (bookId !== reference.bookId || chapter !== reference.chapter || (reference.verse && verse !== reference.verse)) continue
        total += 1
        if (matches.length < 60) matches.push({ bookId, book: bookMap.get(bookId)?.name ?? bookId, chapter, verse, text })
      }
    } else {
      const words = term.toLowerCase().match(/[\p{L}\p{N}’']+/gu) ?? []
      for (const [bookId, chapter, verse, text] of index) {
        const searchable = text.toLowerCase()
        if (!words.every(word => searchable.includes(word))) continue
        total += 1
        if (matches.length < 60) matches.push({ bookId, book: bookMap.get(bookId)?.name ?? bookId, chapter, verse, text })
      }
    }
    results.value = matches
    totalResults.value = total
    status.value = 'ready'
  } catch {
    status.value = 'error'
  }
}

function readerLink(result: SearchResult) {
  return { path: '/read', query: { book: result.bookId, chapter: String(result.chapter), verse: result.verse } }
}

function clearSearch() {
  query.value = ''
  submittedQuery.value = ''
  results.value = []
  totalResults.value = 0
  status.value = 'idle'
  nextTick(() => searchInput.value?.focus())
}
</script>

<template>
  <div class="discover-page page-wrap">
    <section class="discover-hero surface" aria-labelledby="discover-title">
      <div class="hero-copy">
        <div class="eyebrow">DISCOVER SCRIPTURE</div>
        <h1 id="discover-title">Explore the <em>Word.</em></h1>
        <p>Find a passage by reference or search for words that matter to you.</p>
      </div>
      <form class="search-box" role="search" @submit.prevent="runSearch()">
        <AppIcon name="search" />
        <input ref="searchInput" v-model="query" type="search" placeholder="John 3:16 or a keyword" aria-label="Search all Scripture">
        <button class="primary-button" type="submit" :disabled="!query.trim() || status === 'loading'">Search <span aria-hidden="true">→</span></button>
      </form>
      <div class="hero-bottom">
        <div class="search-examples"><span>Try</span><button v-for="example in searchExamples" :key="example" type="button" @click="runSearch(example)">{{ example }}</button></div>
        <span class="search-scope">66 books · WEBP</span>
      </div>
    </section>

    <div v-if="status === 'idle'" class="discovery-grid">
      <section class="explore-section" aria-labelledby="topics-title">
        <div class="section-heading"><div><div class="eyebrow">EXPLORE BY THEME</div><h2 id="topics-title">What is on your mind?</h2></div></div>
        <div class="topic-grid">
          <button v-for="topic in topics" :key="topic.title" type="button" class="topic-card surface" @click="runSearch(topic.query)">
            <span class="topic-number">{{ topic.number }}</span><span class="topic-arrow" aria-hidden="true">↗</span><b>{{ topic.title }}</b><small>{{ topic.caption }}</small>
          </button>
        </div>
      </section>
      <section class="passages-section" aria-labelledby="passages-title">
        <div class="section-heading"><div><div class="eyebrow">START WITH A PASSAGE</div><h2 id="passages-title">A few places to begin.</h2></div></div>
        <div class="popular-list surface">
          <NuxtLink v-for="passage in popularPassages" :key="`${passage.bookId}-${passage.chapter}-${passage.verse}`" :to="readerLink(passage)" class="passage-row">
            <span>{{ passage.book }} {{ passage.chapter }}:{{ passage.verse }}</span><p>“{{ passage.text }}”</p><span class="passage-arrow" aria-hidden="true">↗</span>
          </NuxtLink>
        </div>
      </section>
    </div>

    <section v-else class="results-section" aria-live="polite">
      <div class="results-heading">
        <div><div class="eyebrow">SEARCH RESULTS</div><h2 v-if="status === 'ready'">{{ totalResults.toLocaleString() }} {{ totalResults === 1 ? 'verse' : 'verses' }} found</h2><h2 v-else-if="status === 'loading'">Searching Scripture…</h2><h2 v-else>Search is temporarily unavailable.</h2><p v-if="status === 'ready'">For “{{ submittedQuery }}”</p></div>
        <button type="button" class="outline-button" @click="clearSearch">Clear search</button>
      </div>
      <div v-if="status === 'loading'" class="search-state surface"><i></i><p>Looking through 31,098 verses…</p></div>
      <div v-else-if="status === 'error'" class="search-state surface"><AppIcon name="search" /><h3>Search is unavailable.</h3><p>The Bible search index could not be opened.</p><button class="outline-button" type="button" @click="runSearch()">Try again</button></div>
      <div v-else-if="results.length" class="result-list surface">
        <NuxtLink v-for="result in results" :key="`${result.bookId}-${result.chapter}-${result.verse}`" :to="readerLink(result)" class="result-row">
          <span class="result-reference">{{ result.book }} {{ result.chapter }}:{{ result.verse }}</span><p>{{ result.text }}</p><span class="result-arrow" aria-hidden="true">↗</span>
        </NuxtLink>
        <p v-if="totalResults > results.length" class="result-limit">Showing the first {{ results.length }} results. Add another word to narrow your search.</p>
      </div>
      <div v-else-if="status === 'ready'" class="search-state surface"><AppIcon name="search" /><h3>No verses matched.</h3><p>Try fewer words or a reference such as John 3:16.</p></div>
    </section>
  </div>
</template>

<style scoped>
.discover-page { width: min(1100px, calc(100% - 72px)); padding-top: 30px; }
.discover-hero { position: relative; overflow: hidden; padding: 33px 36px 21px; background: linear-gradient(125deg, var(--surface), var(--surface-2)); }
.discover-hero::after { position: absolute; right: -75px; top: -155px; width: 350px; height: 350px; border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent); border-radius: 50%; box-shadow: 0 0 0 43px color-mix(in srgb, var(--accent) 5%, transparent), 0 0 0 88px color-mix(in srgb, var(--text) 3%, transparent); content: ''; pointer-events: none; }
.hero-copy, .search-box, .hero-bottom { position: relative; z-index: 1; }
.discover-hero h1 { margin: 10px 0 8px; font-size: clamp(36px, 4vw, 48px); }
.hero-copy p { max-width: 530px; margin: 0; color: var(--muted); font-size: 15px; line-height: 1.55; }
.search-box { min-height: 64px; display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; align-items: center; gap: 14px; margin-top: 27px; padding: 8px 9px 8px 17px; border: 1px solid var(--line); border-radius: 9px; background: var(--surface); box-shadow: 0 14px 35px rgb(0 0 0 / .08); transition: border-color .18s, box-shadow .18s; }
.search-box:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.search-box > :deep(svg) { width: 21px; height: 21px; color: var(--accent-bright); }
.search-box input { min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 16px; }
.search-box input::placeholder { color: var(--muted); }
.search-box .primary-button { min-width: 104px; min-height: 44px; }
.search-box .primary-button:disabled { cursor: not-allowed; opacity: .55; }
.search-box .primary-button:not(:disabled):hover { filter: brightness(1.08); }
.hero-bottom { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.search-examples { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.search-examples > span, .search-scope { color: var(--muted); font-size: 12px; }
.search-examples button { min-height: 30px; padding: 3px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 12px; transition: border-color .18s, color .18s, background .18s; }
.search-examples button:hover { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-bright); }
.search-scope { white-space: nowrap; }
.discovery-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 30px; margin-top: 29px; }
.section-heading { margin-bottom: 14px; }
.section-heading h2, .results-heading h2 { margin: 7px 0 0; font: 500 25px/1.25 var(--serif); }
.topic-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.topic-card { min-height: 137px; display: grid; grid-template-columns: 1fr auto; grid-template-rows: 1fr auto auto; align-items: start; gap: 1px; padding: 17px; color: var(--text); text-align: left; transition: border-color .18s, background .18s, transform .18s; }
.topic-card:hover { border-color: var(--accent); background: color-mix(in srgb, var(--accent-soft) 48%, var(--surface)); transform: translateY(-2px); }
.topic-number { color: var(--accent-bright); font-size: 12px; font-weight: 700; letter-spacing: 1px; }
.topic-arrow { color: var(--muted); font-size: 16px; line-height: 1; }
.topic-card b, .topic-card small { grid-column: 1 / -1; }
.topic-card b { font: 500 20px/1.25 var(--serif); }
.topic-card small { margin-top: 3px; color: var(--muted); font-size: 12px; line-height: 1.35; }
.popular-list, .result-list { overflow: hidden; }
.passage-row { position: relative; min-height: 88px; display: grid; align-content: center; gap: 5px; padding: 14px 48px 14px 19px; border-bottom: 1px solid var(--line); transition: background .18s; }
.passage-row:last-child, .result-row:last-of-type { border-bottom: 0; }
.passage-row:hover, .result-row:hover { background: var(--accent-soft); }
.passage-row > span:first-child, .result-reference { color: var(--accent-bright); font-size: 12px; font-weight: 800; letter-spacing: .4px; }
.passage-row p { display: -webkit-box; overflow: hidden; margin: 0; color: var(--text); font: 400 15px/1.5 Georgia, serif; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.passage-arrow { position: absolute; right: 19px; top: 50%; color: var(--muted); font-size: 18px; transform: translateY(-50%); }
.passage-row:hover .passage-arrow, .result-row:hover .result-arrow { color: var(--accent-bright); }
.results-section { margin-top: 31px; }
.results-heading { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 15px; }
.results-heading p { margin: 6px 0 0; color: var(--muted); font-size: 14px; }
.results-heading .outline-button { flex: 0 0 auto; }
.results-heading .outline-button:hover { border-color: var(--accent); color: var(--accent-bright); }
.result-row { display: grid; grid-template-columns: 135px minmax(0, 1fr) 20px; align-items: start; gap: 16px; padding: 18px 20px; border-bottom: 1px solid var(--line); transition: background .18s; }
.result-row p { margin: 0; color: var(--text); font: 400 16px/1.55 Georgia, serif; }
.result-arrow { color: var(--muted); font-size: 18px; line-height: 1; }
.result-limit { margin: 0; padding: 16px 20px; color: var(--muted); font-size: 13px; text-align: center; }
.search-state { min-height: 260px; display: grid; place-items: center; align-content: center; padding: 28px; text-align: center; }
.search-state > i { width: 10px; height: 10px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 7px var(--accent-soft); animation: searchPulse 1.1s infinite ease-in-out; }
.search-state > :deep(svg) { width: 30px; height: 30px; color: var(--accent-bright); }
.search-state h3 { margin: 13px 0 0; font: 500 22px var(--serif); }
.search-state p { max-width: 320px; margin: 10px 0 0; color: var(--muted); font-size: 14px; }
.search-state .outline-button { margin-top: 17px; }
@keyframes searchPulse { 50% { opacity: .45; transform: scale(.78); } }
@media (max-width: 900px) { .discovery-grid { gap: 26px; } .topic-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 580px) {
  .discover-page { width: calc(100% - 28px); padding-top: 18px; }
  .discover-hero { padding: 24px 20px 19px; }
  .discover-hero h1 { font-size: 35px; }
  .hero-copy p { font-size: 14px; }
  .search-box { min-height: 58px; grid-template-columns: 20px minmax(0, 1fr) auto; gap: 9px; margin-top: 22px; padding: 6px 7px 6px 11px; }
  .search-box .primary-button { min-width: 78px; min-height: 42px; padding-inline: 10px; }
  .search-box .primary-button span { display: none; }
  .search-box input { font-size: 14px; }
  .search-scope { display: none; }
  .discovery-grid { margin-top: 25px; }
  .section-heading h2, .results-heading h2 { font-size: 23px; }
  .topic-card { min-height: 126px; padding: 14px; }
  .topic-card b { font-size: 19px; }
  .result-row { grid-template-columns: minmax(0, 1fr) 20px; gap: 5px 10px; padding: 16px; }
  .result-reference, .result-row p { grid-column: 1; }
  .result-arrow { grid-column: 2; grid-row: 1 / span 2; align-self: center; }
  .results-heading { align-items: start; }
}
@media (max-width: 390px) {
  .discover-page { width: calc(100% - 20px); }
  .discover-hero { padding: 21px 15px 17px; }
  .discover-hero h1 { font-size: 31px; }
  .topic-grid { gap: 8px; }
  .topic-card { min-height: 121px; padding: 12px; }
  .topic-card b { font-size: 17px; }
  .topic-card small { font-size: 11px; }
  .results-heading { flex-wrap: wrap; }
}
</style>
