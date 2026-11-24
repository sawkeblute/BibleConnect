<script setup lang="ts">
import { bibleBooks } from '~/data/bibleBooks'
import { timelineEras, timelineEvents, timelineStories, type TimelineEvent } from '~/data/timeline'

definePageMeta({ title: 'Bible timeline' })

const activeEra = ref('all')
const testament = ref<'all' | 'old' | 'new'>('all')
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

function readerLink(event: TimelineEvent) {
  const book = bookByName.get(event.book)
  return { path: '/read', query: { book: book?.id ?? 'GEN', chapter: String(event.chapter) } }
}
</script>

<template>
  <div class="timeline-page page-wrap">
    <section class="timeline-hero surface">
      <div class="timeline-hero-copy">
        <div class="eyebrow">ONE STORY · MANY GENERATIONS</div>
        <h1>The story across <em>time.</em></h1>
        <p>Follow the Bible’s major people, covenants, kingdoms, exiles, and the early church. Open any moment for its complete story and Scripture references.</p>
        <a class="primary-button" href="#timeline-events">Begin the journey <span>↓</span></a>
      </div>
      <div class="timeline-stat" aria-label="27 timeline stories"><span>27</span><small>STORIES</small><i></i></div>
      <p class="dating-note"><b>About the dates</b> Ancient chronology is not exact. Approximate and debated dates are clearly labelled instead of being presented as certainty.</p>
    </section>

    <section class="era-section" aria-labelledby="era-heading">
      <div class="section-heading"><div><div class="eyebrow">CHOOSE AN ERA</div><h2 id="era-heading">Move through the whole story.</h2></div><span>{{ filteredEvents.length }} moments</span></div>
      <div class="era-grid">
        <button type="button" class="era-card surface" :class="{ selected: activeEra === 'all' }" :aria-pressed="activeEra === 'all'" @click="activeEra = 'all'">
          <span>ALL</span><b>All eras</b><small>Follow the full story</small>
        </button>
        <button v-for="(era, index) in timelineEras" :key="era.id" type="button" class="era-card surface" :class="{ selected: activeEra === era.id }" :aria-pressed="activeEra === era.id" @click="activeEra = era.id">
          <span>{{ String(index + 1).padStart(2, '0') }}</span><b>{{ era.name }}</b><small>{{ era.period }}</small>
        </button>
      </div>
    </section>

    <section id="timeline-events" class="events-section">
      <div class="filter-bar surface">
        <label class="timeline-search"><span aria-hidden="true">⌕</span><input v-model="searchQuery" type="search" placeholder="Search people, places, or events" aria-label="Search timeline events"></label>
        <label class="testament-filter"><span>TESTAMENT</span><select v-model="testament" aria-label="Filter by testament"><option value="all">All Scripture</option><option value="old">Old Testament</option><option value="new">New Testament</option></select></label>
        <button v-if="filtersActive" type="button" class="clear-filter" @click="clearFilters">Clear filters ×</button>
        <span class="result-count">{{ filteredEvents.length }} {{ filteredEvents.length === 1 ? 'moment' : 'moments' }} along the way</span>
      </div>

      <div v-if="filteredGroups.length" class="timeline-groups">
        <section v-for="group in filteredGroups" :key="group.era.id" class="timeline-group">
          <header class="group-heading">
            <span class="group-number">{{ String(group.index + 1).padStart(2, '0') }}</span>
            <div><span>{{ group.era.period }}</span><h2>{{ group.era.name }}</h2><p>{{ group.era.summary }}</p></div>
            <b>{{ group.era.scope }}</b>
          </header>

          <div class="event-track">
            <article v-for="event in group.events" :key="event.title" class="event-row">
              <div class="event-date">{{ event.date }}</div>
              <div class="event-marker" aria-hidden="true"><i></i></div>
              <div class="event-card surface" :class="{ open: openStories.includes(event.title) }">
                <button type="button" class="event-summary" :aria-expanded="openStories.includes(event.title)" @click="toggleStory(event.title)">
                  <span class="event-kind">{{ event.kind }}</span><b>{{ event.title }}</b><p>{{ event.summary }}</p><span class="story-action">{{ openStories.includes(event.title) ? 'Close story −' : 'Read full story +' }}</span>
                </button>
                <div v-if="openStories.includes(event.title)" class="event-detail">
                  <div class="story-label">THE COMPLETE STORY · {{ event.ref }}</div>
                  <p v-for="paragraph in timelineStories[event.title]" :key="paragraph">{{ paragraph }}</p>
                  <footer><span>{{ event.ref }}</span><NuxtLink :to="readerLink(event)">Read the passage <span>→</span></NuxtLink></footer>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>

      <div v-else class="empty-timeline surface"><span>⌕</span><h2>No timeline moments found.</h2><p>Try another word or clear the active filters.</p><button class="outline-button" type="button" @click="clearFilters">Show the full timeline</button></div>
    </section>
  </div>
</template>

<style scoped>
.timeline-page { width: min(1120px, calc(100% - 72px)); }
.timeline-hero { min-height: 330px; position: relative; overflow: hidden; display: flex; align-items: center; padding: 48px; background: radial-gradient(circle at 82% 48%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 28%), linear-gradient(120deg, var(--surface), var(--surface-2)); }
.timeline-hero::after { position: absolute; right: -110px; top: -170px; width: 520px; height: 520px; border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent); border-radius: 50%; box-shadow: 0 0 0 58px color-mix(in srgb, var(--accent) 5%, transparent), 0 0 0 116px color-mix(in srgb, var(--text) 3%, transparent); content: ''; }
.timeline-hero-copy { position: relative; z-index: 2; max-width: 620px; }
.timeline-hero h1 { margin-top: 14px; font-size: 45px; }
.timeline-hero-copy > p { max-width: 540px; color: var(--muted); font-size: 15px; line-height: 1.8; }
.timeline-hero .primary-button { margin-top: 14px; }
.timeline-stat { position: absolute; z-index: 2; right: 105px; top: 73px; width: 120px; height: 120px; display: grid; place-items: center; align-content: center; border-radius: 50%; background: radial-gradient(circle at 30% 25%, #ff7b8b, var(--accent) 44%, #681827); color: white; box-shadow: 0 25px 65px rgb(239 35 60 / .3); }
.timeline-stat::after { position: absolute; inset: -29px -47px; border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent); border-radius: 50%; content: ''; transform: rotate(-28deg); }
.timeline-stat span { font: 500 39px/1 var(--serif); }
.timeline-stat small { margin-top: 4px; font-size: 11px; letter-spacing: 1.7px; }
.dating-note { position: absolute; z-index: 2; right: 29px; bottom: 20px; max-width: 330px; margin: 0; color: var(--muted); font-size: 12px; line-height: 1.5; text-align: right; }
.dating-note b { color: var(--text); }
.section-heading { display: flex; align-items: end; justify-content: space-between; margin: 37px 0 16px; }
.section-heading h2 { margin: 8px 0 0; font: 500 25px var(--serif); }
.section-heading > span { color: var(--muted); font-size: 12px; letter-spacing: 1px; }
.era-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; }
.era-card { min-height: 105px; display: grid; align-content: center; gap: 5px; padding: 14px; color: var(--muted); text-align: left; transition: .18s; }
.era-card:hover { border-color: var(--accent); transform: translateY(-2px); }
.era-card.selected { border-color: var(--accent); background: var(--accent-soft); }
.era-card > span { color: var(--accent); font-size: 11px; font-weight: 700; letter-spacing: 1px; }
.era-card b { color: var(--text); font: 500 17px/1.3 var(--serif); }
.era-card small { overflow: hidden; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.events-section { scroll-margin-top: 82px; }
.filter-bar { position: sticky; z-index: 4; top: 78px; display: flex; align-items: end; gap: 10px; margin-top: 25px; padding: 12px; box-shadow: 0 12px 30px rgb(0 0 0 / .08); }
.timeline-search { min-width: 260px; height: 44px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); color: var(--muted); }
.timeline-search input { width: 100%; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 13px; }
.testament-filter { display: grid; gap: 4px; }
.testament-filter > span { color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: 1px; }
.testament-filter select { height: 44px; padding: 0 34px 0 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); color: var(--text); font-size: 13px; }
.clear-filter { min-height: 44px; border: 0; background: transparent; color: var(--accent); font-size: 13px; }
.result-count { margin: 0 4px 10px auto; color: var(--muted); font-size: 12px; }
.timeline-group { margin-top: 42px; }
.group-heading { display: grid; grid-template-columns: 54px minmax(0, 1fr) auto; align-items: center; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
.group-number { width: 46px; height: 46px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 50%; color: var(--accent); font: 500 15px var(--serif); }
.group-heading div > span { color: var(--accent); font-size: 11px; font-weight: 700; letter-spacing: 1px; }
.group-heading h2 { margin: 4px 0 2px; font: 500 24px var(--serif); }
.group-heading p { margin: 0; color: var(--muted); font-size: 13px; }
.group-heading > b { color: var(--muted); font-size: 12px; font-weight: 500; }
.event-track { padding-top: 18px; }
.event-row { display: grid; grid-template-columns: 165px 30px minmax(0, 1fr); align-items: start; }
.event-date { padding: 20px 12px 0 0; color: var(--muted); font-size: 11px; font-weight: 700; line-height: 1.5; letter-spacing: .65px; text-align: right; }
.event-marker { position: relative; height: 100%; display: flex; justify-content: center; }
.event-marker::after { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--line); content: ''; }
.event-marker i { z-index: 1; width: 9px; height: 9px; margin-top: 23px; border: 2px solid var(--surface); border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.event-card { margin-bottom: 12px; overflow: hidden; }
.event-card.open { border-color: color-mix(in srgb, var(--accent) 55%, var(--line)); }
.event-summary { width: 100%; display: grid; grid-template-columns: minmax(0, 1fr) auto; padding: 19px 21px; border: 0; background: transparent; color: var(--text); text-align: left; }
.event-kind { grid-column: 1; color: var(--accent); font-size: 11px; font-weight: 700; letter-spacing: 1px; }
.event-summary b { grid-column: 1; margin-top: 6px; font: 500 21px var(--serif); }
.event-summary p { grid-column: 1; max-width: 690px; margin: 8px 0 0; color: var(--muted); font-size: 15px; line-height: 1.7; }
.story-action { grid-column: 2; grid-row: 1 / span 3; align-self: center; padding-left: 20px; color: var(--accent); font-size: 12px; white-space: nowrap; }
.event-detail { padding: 23px 25px 0; border-top: 1px solid var(--line); background: var(--surface-2); }
.story-label { margin-bottom: 15px; color: var(--accent); font-size: 11px; font-weight: 700; letter-spacing: 1.1px; }
.event-detail > p { max-width: 780px; margin: 0 auto 16px; color: var(--text); font: 500 17px/1.8 var(--serif); }
.event-detail footer { display: flex; align-items: center; justify-content: space-between; margin-top: 20px; padding: 14px 0; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
.event-detail footer a { color: var(--accent); font-weight: 700; }
.empty-timeline { min-height: 270px; display: grid; place-items: center; align-content: center; margin-top: 25px; text-align: center; }
.empty-timeline > span { color: var(--accent); font-size: 28px; }
.empty-timeline h2 { margin: 12px 0 4px; font: 500 22px var(--serif); }
.empty-timeline p { color: var(--muted); font-size: 14px; }
.empty-timeline .outline-button { margin-top: 10px; }
@media (max-width: 900px) { .timeline-stat { right: 55px; transform: scale(.82); } .timeline-hero-copy { max-width: 62%; } .era-grid { grid-template-columns: repeat(2, 1fr); } .event-row { grid-template-columns: 125px 25px minmax(0, 1fr); } }
@media (max-width: 680px) {
  .timeline-page { width: calc(100% - 28px); }
  .timeline-hero { min-height: 350px; padding: 27px 22px 82px; align-items: flex-start; }
  .timeline-hero-copy { max-width: none; }
  .timeline-hero h1 { font-size: 36px; }
  .timeline-stat { display: none; }
  .dating-note { right: 20px; bottom: 18px; left: 20px; max-width: none; text-align: left; }
  .era-grid { display: flex; overflow-x: auto; padding-bottom: 5px; scroll-snap-type: x mandatory; }
  .era-card { min-width: 150px; scroll-snap-align: start; }
  .filter-bar { top: 72px; flex-wrap: wrap; }
  .timeline-search { min-width: 0; flex: 1 1 100%; }
  .result-count { margin: 0 0 10px auto; }
  .group-heading { grid-template-columns: 42px minmax(0, 1fr); gap: 10px; }
  .group-heading > b { display: none; }
  .group-number { width: 38px; height: 38px; }
  .event-row { grid-template-columns: 19px minmax(0, 1fr); }
  .event-date { grid-column: 2; padding: 13px 0 5px 12px; text-align: left; }
  .event-marker { grid-column: 1; grid-row: 1 / span 2; }
  .event-marker i { margin-top: 19px; }
  .event-card { grid-column: 2; }
  .event-summary { display: block; padding: 16px; }
  .event-summary b, .event-summary p, .story-action { display: block; }
  .story-action { margin-top: 12px; padding: 0; }
  .event-detail { padding: 18px 16px 0; }
  .event-detail > p { font-size: 17px; }
}
@media (max-width: 460px) {
  .timeline-page { width: calc(100% - 24px); }
  .timeline-hero { min-height: 0; padding: 24px 18px 92px; }
  .timeline-hero h1 { font-size: 33px; }
  .section-heading { align-items: flex-start; flex-direction: column; gap: 6px; }
  .filter-bar { align-items: stretch; gap: 8px; padding: 9px; }
  .testament-filter { flex: 1 1 100%; }
  .testament-filter select { width: 100%; }
  .clear-filter { width: 100%; border: 1px solid var(--line); border-radius: 7px; }
  .result-count { width: 100%; margin: 2px 0 0; text-align: right; }
  .group-heading h2 { font-size: 21px; }
  .group-heading p { line-height: 1.5; }
  .event-summary b { font-size: 19px; }
  .event-summary p { font-size: 14px; }
  .event-detail { padding-inline: 14px; }
  .event-detail > p { font-size: 16px; line-height: 1.75; }
  .event-detail footer { align-items: flex-start; flex-direction: column; gap: 8px; }
}
</style>
