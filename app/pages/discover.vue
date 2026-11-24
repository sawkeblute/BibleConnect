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
let searchIndex: SearchRow[] | null = null

const bookMap = new Map(bibleBooks.map(book => [book.id, book]))
const aliases = [
  ...bibleBooks.map(book => ({ label: book.name.toLowerCase(), id: book.id })),
  { label: 'psalm', id: 'PSA' }, { label: 'psalms', id: 'PSA' },
  { label: 'song of solomon', id: 'SNG' }, { label: 'songs', id: 'SNG' },
].sort((a, b) => b.label.length - a.label.length)

const topics = [
  { symbol: '☼', title: 'Finding peace', caption: 'When life feels loud', query: 'peace' },
  { symbol: '✧', title: 'A little more hope', caption: 'For the days ahead', query: 'hope' },
  { symbol: '❋', title: 'Practice gratitude', caption: 'Notice the good', query: 'give thanks' },
  { symbol: '⌁', title: 'Finding courage', caption: 'Take the next step', query: 'do not be afraid' },
]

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
</script>

<template>
  <div class="discover-page page-wrap">
    <section class="discover-hero">
      <div class="eyebrow">SEARCH · EXPLORE · CONNECT</div>
      <h1>Explore the <em>Word.</em></h1>
      <p>Search all 66 books by reference, exact phrase, keyword, or a question you are carrying.</p>
      <form class="search-box surface" role="search" @submit.prevent="runSearch()">
        <span aria-hidden="true">⌕</span>
        <input v-model="query" type="search" placeholder="Try “peace”, “John 3:16”, or “do not be afraid”" aria-label="Search all Scripture">
        <button class="primary-button" type="submit">Search <span>→</span></button>
      </form>
      <div class="search-meta"><span>31,098 verses</span><i></i><span>66 books</span><i></i><span>WEBP translation</span></div>
    </section>

    <section v-if="status === 'idle'" class="topic-section">
      <div class="section-heading"><div><div class="eyebrow">CURATED STARTING POINTS</div><h2>Where would you like to begin?</h2></div></div>
      <div class="topic-grid">
        <button v-for="topic in topics" :key="topic.title" type="button" class="topic-card surface" @click="runSearch(topic.query)">
          <span class="topic-symbol">{{ topic.symbol }}</span><b>{{ topic.title }}</b><small>{{ topic.caption }}</small><i>↗</i>
        </button>
      </div>
      <div class="section-heading popular-heading"><div><div class="eyebrow">POPULAR PASSAGES</div><h2>Words worth returning to.</h2></div></div>
      <div class="popular-list surface">
        <NuxtLink v-for="passage in popularPassages" :key="`${passage.bookId}-${passage.chapter}-${passage.verse}`" :to="readerLink(passage)" class="passage-row">
          <span>{{ passage.book.toUpperCase() }} {{ passage.chapter }}:{{ passage.verse }}</span><p>“{{ passage.text }}”</p><i>↗</i>
        </NuxtLink>
      </div>
    </section>

    <section v-else class="results-section" aria-live="polite">
      <div class="results-heading">
        <div><div class="eyebrow">SEARCH RESULTS</div><h2 v-if="status === 'ready'">{{ totalResults.toLocaleString() }} {{ totalResults === 1 ? 'verse' : 'verses' }} for “{{ submittedQuery }}”</h2><h2 v-else-if="status === 'loading'">Searching all 66 books…</h2><h2 v-else>Search is temporarily unavailable.</h2></div>
        <button type="button" class="outline-button" @click="status = 'idle'; results = []; submittedQuery = ''">Clear search</button>
      </div>
      <div v-if="status === 'loading'" class="search-state surface"><i></i><p>Looking through 31,098 verses…</p></div>
      <div v-else-if="status === 'error'" class="search-state surface"><span>⌁</span><p>The local search index could not be opened.</p><button class="outline-button" type="button" @click="runSearch()">Try again</button></div>
      <div v-else-if="results.length" class="result-list surface">
        <NuxtLink v-for="result in results" :key="`${result.bookId}-${result.chapter}-${result.verse}`" :to="readerLink(result)" class="result-row">
          <span class="result-reference">{{ result.book.toUpperCase() }} {{ result.chapter }}:{{ result.verse }}</span><p>{{ result.text }}</p><span class="result-arrow">↗</span>
        </NuxtLink>
        <p v-if="totalResults > results.length" class="result-limit">Showing the first {{ results.length }} results. Add another word to narrow your search.</p>
      </div>
      <div v-else-if="status === 'ready'" class="search-state surface"><span>⌕</span><h3>No verses matched that search.</h3><p>Check the spelling, use fewer words, or try a reference such as John 3:16.</p></div>
    </section>
  </div>
</template>

<style scoped>
.discover-page { width: min(1050px, calc(100% - 72px)); }
.discover-hero { position: relative; overflow: hidden; padding: 35px 0 13px; }
.discover-hero::after { position: absolute; z-index: -1; right: -80px; top: -150px; width: 360px; height: 360px; border: 1px solid color-mix(in srgb, var(--accent) 23%, transparent); border-radius: 50%; box-shadow: 0 0 0 45px color-mix(in srgb, var(--accent) 5%, transparent), 0 0 0 90px color-mix(in srgb, var(--text) 3%, transparent); content: ''; }
.discover-hero h1 { margin-top: 14px; font-size: 45px; }
.discover-hero > p { color: var(--muted); font-size: 15px; }
.search-box { min-height: 66px; display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; align-items: center; gap: 8px; margin-top: 25px; padding: 9px 10px 9px 17px; box-shadow: 0 18px 55px rgb(0 0 0 / .12); }
.search-box > span { color: var(--accent); font-size: 21px; }
.search-box input { min-width: 0; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 15px; }
.search-box input::placeholder { color: var(--muted); }
.search-box .primary-button { min-width: 105px; }
.search-meta { display: flex; align-items: center; gap: 8px; margin-top: 10px; color: var(--muted); font-size: 11px; letter-spacing: .65px; }
.search-meta i { width: 3px; height: 3px; border-radius: 50%; background: var(--accent); }
.section-heading, .results-heading { display: flex; align-items: end; justify-content: space-between; margin: 35px 0 15px; }
.section-heading h2, .results-heading h2 { margin: 8px 0 0; font: 500 25px var(--serif); }
.topic-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.topic-card { min-height: 145px; position: relative; display: grid; align-content: end; gap: 3px; padding: 17px; color: var(--text); text-align: left; transition: .18s; }
.topic-card:hover { border-color: var(--accent); transform: translateY(-3px); }
.topic-symbol { position: absolute; left: 17px; top: 15px; color: var(--accent); font-size: 22px; }
.topic-card b { font: 500 17px/1.3 var(--serif); }
.topic-card small { color: var(--muted); font-size: 12px; }
.topic-card i { position: absolute; right: 15px; top: 15px; color: var(--muted); font-style: normal; }
.popular-heading { margin-top: 31px; }
.popular-list, .result-list { overflow: hidden; }
.passage-row, .result-row { display: grid; grid-template-columns: 155px minmax(0, 1fr) 20px; align-items: center; gap: 14px; min-height: 63px; padding: 12px 17px; border-bottom: 1px solid var(--line); transition: background .15s; }
.passage-row:last-child, .result-row:last-of-type { border-bottom: 0; }
.passage-row:hover, .result-row:hover { background: var(--accent-soft); }
.passage-row > span, .result-reference { color: var(--accent); font-size: 12px; font-weight: 700; letter-spacing: .7px; }
.passage-row p, .result-row p { margin: 0; color: var(--text); font: 500 16px/1.6 var(--serif); }
.passage-row i, .result-arrow { color: var(--muted); font-style: normal; }
.results-section { min-height: 430px; }
.results-heading .outline-button { flex: 0 0 auto; }
.search-state { min-height: 300px; display: grid; place-items: center; align-content: center; text-align: center; }
.search-state > i { width: 10px; height: 10px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 7px var(--accent-soft); animation: searchPulse 1.1s infinite ease-in-out; }
.search-state > span { color: var(--accent); font-size: 30px; }
.search-state h3 { margin: 12px 0 4px; font: 500 20px var(--serif); }
.search-state p { margin: 16px 0 0; color: var(--muted); font-size: 14px; }
.search-state .outline-button { margin-top: 15px; }
.result-list { max-height: 600px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--surface-3) transparent; }
.result-limit { margin: 0; padding: 13px 17px; color: var(--muted); font-size: 12px; text-align: center; }
@keyframes searchPulse { 50% { opacity: .45; transform: scale(.78); } }
@media (max-width: 800px) { .topic-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 580px) {
  .discover-page { width: calc(100% - 28px); }
  .discover-hero h1 { font-size: 36px; }
  .search-box { min-height: 58px; grid-template-columns: 25px minmax(0, 1fr) 42px; padding-left: 11px; }
  .search-box .primary-button { min-width: 0; width: 42px; padding: 0; font-size: 0; }
  .search-box .primary-button span { font-size: 17px; }
  .topic-grid { gap: 8px; }
  .topic-card { min-height: 125px; padding: 13px; }
  .passage-row, .result-row { grid-template-columns: 1fr 18px; gap: 6px; }
  .passage-row > span, .result-reference { grid-column: 1; }
  .passage-row p, .result-row p { grid-column: 1; }
  .passage-row i, .result-arrow { grid-column: 2; grid-row: 1 / span 2; }
  .results-heading { align-items: flex-start; gap: 12px; }
  .results-heading h2 { font-size: 20px; }
}
@media (max-width: 430px) {
  .discover-page { width: calc(100% - 24px); }
  .discover-hero { padding-top: 24px; }
  .discover-hero h1 { font-size: 33px; }
  .discover-hero > p { line-height: 1.65; }
  .search-meta { flex-wrap: wrap; row-gap: 3px; }
  .topic-grid { grid-template-columns: 1fr; }
  .topic-card { min-height: 110px; }
  .section-heading, .results-heading { align-items: stretch; flex-direction: column; }
  .results-heading .outline-button { align-self: flex-start; }
  .passage-row, .result-row { padding-inline: 13px; }
  .passage-row p, .result-row p { font-size: 15px; }
  .search-state { min-height: 240px; padding: 24px 16px; }
}
</style>
