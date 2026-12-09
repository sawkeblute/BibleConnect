<script setup lang="ts">
import { timelineContext } from '~/data/timelineContext'
import { bibleBooks } from '~/data/bibleBooks'
import { timelineEras, timelineEvents, timelineStories, type TimelineEvent } from '~/data/timeline'

definePageMeta({ title: 'Bible timeline' })

const activeEra = ref('all')
const testament = ref<'all' | 'old' | 'new'>('all')
const testamentOptions = [
  { value: 'all', label: 'All Scripture' },
  { value: 'old', label: 'Old Testament' },
  { value: 'new', label: 'New Testament' },
]
const searchQuery = ref('')
const openStories = ref<string[]>([])

const bookByName = new Map(bibleBooks.map(book => [book.name, book]))
const filteredEvents = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return timelineEvents.filter(event => {
    const book = bookByName.get(event.book)
    const matchesEra = activeEra.value === 'all' || event.era === activeEra.value
    const matchesTestament = testament.value === 'all' || book?.testament === testament.value
    const searchable = `${event.title} ${event.summary} ${event.ref} ${event.kind} ${event.detail}`.toLowerCase()
    return matchesEra && matchesTestament && (!query || searchable.includes(query))
  })
})

const filteredGroups = computed(() => timelineEras.map((era, index) => ({
  era,
  index,
  events: filteredEvents.value.filter(event => event.era === era.id),
})).filter(group => group.events.length))

const filtersActive = computed(() => activeEra.value !== 'all' || testament.value !== 'all' || searchQuery.value.trim().length > 0)

function toggleStory(title: string) {
  openStories.value = openStories.value.includes(title) ? openStories.value.filter(item => item !== title) : [...openStories.value, title]
}

function clearFilters() {
  activeEra.value = 'all'
  testament.value = 'all'
  searchQuery.value = ''
}

function setTestament(value: string) {
  if (value === 'all' || value === 'old' || value === 'new') testament.value = value
}

function readerLink(event: TimelineEvent) {
  const book = bookByName.get(event.book)
  return { path: '/read', query: { book: book?.id ?? 'GEN', chapter: String(event.chapter) } }
}
</script>

<template>
  <div class="timeline-page page-wrap">
    <section class="journey-hero surface">
      <div class="hero-copy">
        <div class="eyebrow">THE BIBLE TIMELINE</div>
        <h1>Ancient world.<br><em>Enduring story.</em></h1>
        <p>Explore the people, places, and turning points of Scripture.</p>
        <a href="#timeline-events" class="primary-button">Explore the timeline <span aria-hidden="true">↓</span></a>
        <div class="hero-meta"><span>{{ timelineEvents.length }} moments</span><span>7 eras</span><span>One connected story</span></div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="artifact artifact-back"><TimelineLandscape era="exodus" /><span>THE JOURNEY</span></div>
        <div class="artifact artifact-front"><TimelineLandscape era="kingdom" /><span>THE KINGDOMS</span><b>Stories that shaped generations.</b></div>

      </div>
    </section>

    <nav class="era-navigation" aria-label="Choose a timeline era">
      <button :class="{ selected: activeEra === 'all' }" :aria-pressed="activeEra === 'all'" @click="activeEra = 'all'">All eras <span>{{ timelineEvents.length }}</span></button>
      <button v-for="(era, index) in timelineEras" :key="era.id" :class="{ selected: activeEra === era.id }" :aria-pressed="activeEra === era.id" @click="activeEra = era.id"><span>{{ String(index + 1).padStart(2, '0') }}</span>{{ era.name }}</button>
    </nav>

    <section id="timeline-events" aria-label="Timeline events">
      <div class="filter-bar">
        <label class="timeline-search"><AppIcon name="search" /><input v-model="searchQuery" type="search" placeholder="Find a person, place, or story" aria-label="Search timeline"></label>
        <AppDropdown :model-value="testament" :options="testamentOptions" label="Filter by testament" @update:model-value="setTestament" />
        <button v-if="filtersActive" class="clear-filter" @click="clearFilters">Reset filters</button>
        <span class="result-count" aria-live="polite">{{ filteredEvents.length }} moments</span>
      </div>
      <details class="date-guide"><summary>How to read this timeline</summary><p>Follow the story from top to bottom. Spacing is not proportional to elapsed years. BCE means before the Common Era; CE means Common Era; “c.” means approximately. Early narratives follow Scripture’s sequence; later dates use historical anchors where available. Artwork is symbolic, not an archaeological reconstruction.</p></details>

      <div v-if="filteredGroups.length" class="timeline-groups">
        <section v-for="group in filteredGroups" :key="group.era.id" class="timeline-group" :aria-labelledby="`era-${group.era.id}`">
          <header class="era-banner surface">
            <TimelineLandscape :era="group.era.id" class="era-art" />
            <div class="era-title"><span class="era-kicker">ERA {{ String(group.index + 1).padStart(2, '0') }} <i /> {{ group.era.period }}</span><h2 :id="`era-${group.era.id}`">{{ group.era.name }}</h2><p>{{ group.era.summary }}</p><span class="era-location">{{ timelineContext[group.era.id]?.place }}</span></div>
          </header>
          <div class="era-content">
            <aside class="era-context"><span class="context-label">THE BIG PICTURE</span><h3>{{ timelineContext[group.era.id]?.anchor }}</h3><span class="scope">{{ group.era.scope }}</span><details><summary>{{ timelineContext[group.era.id]?.label }} <span aria-hidden="true">+</span></summary><p>{{ timelineContext[group.era.id]?.note }}</p><a v-if="timelineContext[group.era.id]?.source" :href="timelineContext[group.era.id]?.source" target="_blank" rel="noopener noreferrer">{{ timelineContext[group.era.id]?.sourceName }} ↗</a></details></aside>
            <div class="event-track">
              <article v-for="(event, eventIndex) in group.events" :key="event.title" class="event-row">
                <span class="event-marker" aria-hidden="true">{{ String(eventIndex + 1).padStart(2, '0') }}</span>
                <div class="event-card surface" :class="{ open: openStories.includes(event.title) }">
                  <button class="event-summary" :aria-expanded="openStories.includes(event.title)" :aria-controls="`story-${group.era.id}-${eventIndex}`" @click="toggleStory(event.title)">
                    <span class="event-date">{{ event.date }}</span><span class="event-title">{{ event.title }}</span><span class="event-excerpt">{{ event.summary }}</span><span class="event-bottom"><span>{{ event.ref }}</span><span class="story-action">{{ openStories.includes(event.title) ? 'Close story' : 'Explore story' }} <span aria-hidden="true">{{ openStories.includes(event.title) ? '−' : '+' }}</span></span></span>
                  </button>
                  <div v-if="openStories.includes(event.title)" :id="`story-${group.era.id}-${eventIndex}`" class="event-detail">
                    <div class="story-label">{{ event.kind }}</div>
                    <p v-for="paragraph in timelineStories[event.title]" :key="paragraph">{{ paragraph }}</p>
                    <details class="event-context"><summary>Context for this moment</summary><p>{{ event.detail }}</p></details>
                    <NuxtLink :to="readerLink(event)" class="passage-link">Read in the Bible <span aria-hidden="true">→</span></NuxtLink>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>
      </div>
      <div v-else class="empty-timeline surface"><h2>No matching stories</h2><p>Try a different name or explore all eras.</p><button class="outline-button" @click="clearFilters">Show all moments</button></div>
      <footer class="journey-end"><span>EVERY MOMENT IS PART OF THE STORY</span><p>Keep exploring in Scripture.</p><NuxtLink to="/read" class="outline-button">Open the Bible →</NuxtLink></footer>
    </section>
  </div>
</template>

<style scoped>
.timeline-page { width: min(1200px, calc(100% - 64px)); }
.journey-hero { display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; padding: clamp(26px, 4vw, 52px); gap: 24px; overflow: hidden; background: radial-gradient(ellipse at 90% 60%, var(--accent-soft), transparent 65%), var(--surface); }
.hero-copy h1 { font-size: clamp(36px, 4vw, 58px); line-height: 1.12; margin: 18px 0; letter-spacing: -1.7px; }
.hero-copy > p { color: var(--muted); max-width: 350px; line-height: 1.7; font-size: 16px; }
.hero-copy .primary-button { margin-top: 12px; }
.hero-meta { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 26px; color: var(--muted); font-size: 12px; }
.hero-art { height: 310px; position: relative; perspective: 900px; }
.artifact { position: absolute; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); box-shadow: 0 25px 35px #0002; overflow: hidden; width: 78%; }
.artifact :deep(.landscape) { height: 160px; }
.artifact > span { display: block; margin: 16px 20px 8px; color: var(--muted); letter-spacing: 2px; font-size: 10px; }
.artifact b { display: block; padding: 0 20px 22px; font: 500 22px/1.25 var(--serif); }
.artifact-back { top: 0; right: 0; transform: rotate(8deg) rotateY(-12deg); }
.artifact-front { top: 52px; left: 0; transform: rotate(-6deg) rotateY(12deg); transition: transform .35s; }
.hero-art:hover .artifact-front { transform: rotate(-2deg) translateY(-6px); }
.artifact-caption { position: absolute; bottom: -6px; right: 0; font-size: 9px; letter-spacing: 2px; color: var(--muted); }
.era-navigation { display: flex; gap: 8px; overflow-x: auto; padding: 24px 0 12px; scrollbar-width: thin; }
.era-navigation button { flex-shrink: 0; min-height: 46px; padding: 10px 15px; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); background: var(--surface); font-size: 13px; font-weight: 600; }
.era-navigation button span { margin-right: 6px; font-size: 11px; opacity: .7; }
.era-navigation button.selected { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-bright); }
button:focus-visible, a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
#timeline-events { scroll-margin-top: 90px; }
.filter-bar { display: flex; align-items: center; gap: 12px; padding: 14px 0; }
.timeline-search { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; max-width: 420px; border: 1px solid var(--line); border-radius: 12px; padding: 0 14px; background: var(--surface); }
.timeline-search :deep(svg) { width: 18px; flex-shrink: 0; color: var(--muted); }
.timeline-search input { width: 100%; min-width: 0; height: 48px; border: 0; background: transparent; color: var(--text); font-size: 14px; outline: none; }
.timeline-search:focus-within { outline: 2px solid var(--accent); }
.filter-bar > :deep(.app-dropdown) { width: 210px; flex: 0 0 210px; }
.result-count { margin-left: auto; white-space: nowrap; color: var(--muted); font-size: 12px; }
.clear-filter { background: transparent; border: 0; color: var(--accent-bright); font-size: 13px; }
.date-guide { color: var(--muted); font-size: 13px; margin-bottom: 28px; }
summary { cursor: pointer; }
.date-guide p { max-width: 780px; line-height: 1.8; }
.timeline-group { margin: 0 0 48px; }
.era-banner { position: relative; overflow: hidden; min-height: 195px; display: flex; align-items: center; }
.era-art { position: absolute; inset: 0 0 0 35%; }
.era-art::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, var(--surface), transparent 80%); }
.era-title { position: relative; z-index: 1; padding: 30px; max-width: 75%; }
.era-kicker { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; color: var(--muted); font-size: 11px; letter-spacing: 1px; }
.era-kicker i { height: 3px; width: 3px; background: var(--accent); border-radius: 50%; }
.era-title h2 { font: 500 clamp(28px, 3vw, 37px)/1.2 var(--serif); margin: 12px 0 8px; }
.era-title p { margin: 0 0 14px; font-size: 14px; color: var(--muted); }
.era-location { font-size: 11px; color: var(--muted); letter-spacing: .5px; }
.era-content { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 30px; padding-top: 26px; }
.era-context { padding: 8px 10px 0 0; }
.context-label { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; color: var(--muted); }
.era-context h3 { font: 500 23px/1.4 var(--serif); margin: 12px 0; }
.scope { font-size: 12px; color: var(--muted); }
.era-context details { margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 12px; color: var(--muted); }
.era-context summary { font-weight: 600; color: var(--text); }
.era-context summary span { float: right; color: var(--accent-bright); }
.era-context p { line-height: 1.8; }
.era-context a { color: var(--accent-bright); line-height: 1.7; }
.event-row { position: relative; padding: 0 0 16px 46px; }
.event-row:not(:last-child)::before { content: ''; position: absolute; left: 14px; top: 30px; bottom: -16px; width: 1px; background: var(--line); }
.event-marker { position: absolute; left: 0; top: 21px; width: 29px; height: 29px; display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--line); background: var(--bg); font-size: 10px; color: var(--muted); }
.event-card { overflow: hidden; transition: border-color .2s, box-shadow .2s; }
.event-card:hover { border-color: var(--accent-bright); box-shadow: 0 8px 24px #00000008; }
.event-card.open { border-color: var(--accent-bright); }
.event-summary { display: flex; flex-direction: column; width: 100%; padding: 23px; gap: 10px; text-align: left; border: 0; background: transparent; color: var(--text); }
.event-date { color: var(--accent-bright); font-weight: 700; font-size: 10px; letter-spacing: .8px; line-height: 1.6; }
.event-title { font: 500 23px/1.3 var(--serif); }
.event-excerpt { font-size: 14px; line-height: 1.65; color: var(--muted); }
.event-bottom { width: 100%; display: flex; justify-content: space-between; gap: 12px; margin-top: 6px; font-size: 11px; color: var(--muted); }
.story-action { color: var(--accent-bright); white-space: nowrap; font-weight: 600; }
.story-action > span { margin-left: 8px; font-size: 16px; }
.event-detail { border-top: 1px solid var(--line); padding: 24px; }
.story-label { color: var(--accent-bright); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
.event-detail > p { font-size: 16px; line-height: 1.85; color: var(--text); margin: 16px 0; }
.event-context { padding: 14px; border-radius: 10px; background: var(--surface-2); font-size: 13px; color: var(--muted); line-height: 1.8; }
.passage-link { display: flex; justify-content: space-between; color: var(--accent-bright); font-size: 14px; font-weight: 600; margin-top: 22px; }
.empty-timeline { padding: 40px; text-align: center; }
.journey-end { text-align: center; padding: 10px 0 35px; }
.journey-end > span { font-size: 10px; letter-spacing: 1.5px; color: var(--muted); }
.journey-end p { font: 500 27px var(--serif); }
@media (max-width: 1000px) { .timeline-page { width: calc(100% - 40px); }.era-content { grid-template-columns: 185px minmax(0, 1fr); gap: 20px; }.hero-art { height: 270px; }.artifact :deep(.landscape) { height: 130px; }.artifact b { font-size: 18px; } }
@media (max-width: 700px) { .journey-hero { grid-template-columns: 1fr; }.hero-art { display: none; }.hero-copy h1 { font-size: 40px; }.hero-copy > p { max-width: none; }.era-content { grid-template-columns: 1fr; gap: 20px; }.era-context { padding: 0 4px; }.era-context h3 { font-size: 21px; margin: 8px 0; }.era-context details { margin-top: 12px; padding-top: 12px; }.filter-bar { flex-wrap: wrap; }.timeline-search { flex-basis: 100%; max-width: none; }.filter-bar > :deep(.app-dropdown) { width: auto; flex: 1 1 180px; }.era-title { padding: 24px; max-width: 90%; }.era-art { left: 15%; opacity: .65; }.era-banner { min-height: 180px; }.event-row { padding-left: 38px; }.event-summary { padding: 18px; }.event-detail { padding: 18px; }.event-title { font-size: 22px; }.timeline-group { margin-bottom: 34px; } }
@media (max-width: 400px) { .timeline-page { width: calc(100% - 24px); }.journey-hero { padding: 24px 20px; }.hero-copy h1 { font-size: 35px; }.event-bottom { flex-direction: column; gap: 8px; }.era-kicker { font-size: 10px; }.era-title { max-width: 100%; }.event-summary { padding: 16px; } }
@media (prefers-reduced-motion: reduce) { *, *::before { transition: none !important; }.hero-art:hover .artifact-front { transform: rotate(-6deg) rotateY(12deg); } }
</style>
