<script setup lang="ts">
definePageMeta({ title: 'Notes and saved verses' })
const { data, initialize, addNote, removeNote, removeSavedVerse } = usePersonalData()
const activeTab = ref<'notes' | 'saved'>('notes')
const noteText = ref('')
const noteReference = ref('')
function saveNote() { const text = noteText.value.trim(); if (!text) return; addNote(text, noteReference.value.trim()); noteText.value = ''; noteReference.value = '' }
function formatDate(value: string) { return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)) }
onMounted(initialize)
</script>

<template>
  <div class="library-page page-wrap">
    <div class="eyebrow">YOUR PERSONAL SPACE</div><h1>Words to <em>keep.</em></h1><p class="welcome-copy">Notes and saved verses remain private on this device while you read as a guest.</p>
    <div class="library-tabs" role="tablist"><button type="button" :class="{ active: activeTab === 'notes' }" @click="activeTab = 'notes'">My notes <span>{{ data.notes.length }}</span></button><button type="button" :class="{ active: activeTab === 'saved' }" @click="activeTab = 'saved'">Saved verses <span>{{ data.savedVerses.length }}</span></button></div>
    <section v-if="activeTab === 'notes'">
      <form class="note-compose surface" @submit.prevent="saveNote"><span>✎</span><div><textarea v-model="noteText" required placeholder="Write a reflection, question, or prayer…" aria-label="Note text"></textarea><input v-model="noteReference" placeholder="Optional reference, e.g. John 3:16" aria-label="Bible reference"></div><button class="primary-button" type="submit">Save note</button></form>
      <div v-if="data.notes.length" class="note-grid"><article v-for="note in data.notes" :key="note.id" class="note-card surface"><header><span>{{ note.reference || 'PERSONAL REFLECTION' }}</span><button type="button" aria-label="Delete note" @click="removeNote(note.id)">×</button></header><p>{{ note.text }}</p><small>{{ formatDate(note.createdAt) }}</small></article></div>
      <div v-else class="empty-library surface"><span>✎</span><h2>Your reflections can live here.</h2><p>Write down a thought, prayer, or question to return to.</p></div>
    </section>
    <section v-else>
      <div v-if="data.savedVerses.length" class="saved-list"><article v-for="verse in data.savedVerses" :key="verse.key" class="saved-card surface"><header><NuxtLink :to="{ path: '/read', query: { book: verse.bookId, chapter: verse.chapter, verse: verse.verse } }">{{ verse.book.toUpperCase() }} {{ verse.chapter }}:{{ verse.verse }}</NuxtLink><button type="button" aria-label="Remove saved verse" @click="removeSavedVerse(verse.key)">♥</button></header><blockquote>“{{ verse.text }}”</blockquote><footer><span>WEBP</span><small>Saved {{ formatDate(verse.savedAt) }}</small></footer></article></div>
      <div v-else class="empty-library surface"><span>♡</span><h2>Your collection is ready.</h2><p>Use the heart beside any verse in the reader to save it here.</p><NuxtLink class="primary-button" to="/read">Read the Bible →</NuxtLink></div>
    </section>
  </div>
</template>

<style scoped>
.library-page{width:min(1000px,calc(100% - 72px))}.library-tabs{display:flex;gap:4px;margin:28px 0 13px;padding:5px;border:1px solid var(--line);border-radius:9px;background:var(--surface);width:max-content}.library-tabs button{height:35px;padding:0 15px;border:0;border-radius:6px;background:transparent;color:var(--muted);font-size: 13px}.library-tabs button.active{background:var(--accent-soft);color:var(--accent)}.library-tabs span{margin-left:5px}.note-compose{display:grid;grid-template-columns:30px minmax(0,1fr) auto;align-items:start;gap:10px;padding:16px}.note-compose>span{color:var(--accent);font-size:19px}.note-compose>div{display:grid;gap:8px}.note-compose textarea{min-height:100px;resize:vertical;border:0;outline:0;background:transparent;color:var(--text);font:500 17px/1.65 var(--serif)}.note-compose input{height:31px;padding:0 9px;border:1px solid var(--line);border-radius:6px;background:var(--surface-2);color:var(--text);font-size: 12px}.note-compose .primary-button{align-self:end}.note-grid,.saved-list{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.note-card,.saved-card{padding:17px}.note-card header,.saved-card header{display:flex;align-items:center;justify-content:space-between}.note-card header span,.saved-card header a{color:var(--accent);font-size: 11px;font-weight:700;letter-spacing:.8px}.note-card header button,.saved-card header button{width:27px;height:27px;border:0;background:transparent;color:var(--muted)}.note-card p{min-height:70px;margin:14px 0;color:var(--text);font:500 17px/1.7 var(--serif)}.note-card small,.saved-card small{color:var(--muted);font-size: 11px}.saved-card blockquote{min-height:100px;margin:16px 0;color:var(--text);font:500 18px/1.72 var(--serif)}.saved-card footer{display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:11px;color:var(--muted);font-size: 11px}.saved-card header button{color:var(--accent)}.empty-library{min-height:310px;display:grid;place-items:center;align-content:center;text-align:center}.empty-library>span{color:var(--accent);font-size:35px}.empty-library h2{margin:12px 0 4px;font:500 23px var(--serif)}.empty-library p{color:var(--muted);font-size: 14px}.empty-library .primary-button{margin-top:13px}@media(max-width:700px){.library-page{width:calc(100% - 30px)}.note-grid,.saved-list{grid-template-columns:1fr}.note-compose{grid-template-columns:22px 1fr}.note-compose .primary-button{grid-column:2;justify-self:end}} 
@media(max-width:700px){.library-page{width:calc(100% - 30px)}.note-grid,.saved-list{grid-template-columns:1fr}.note-compose{grid-template-columns:22px 1fr}.note-compose .primary-button{grid-column:2;justify-self:end}}
@media(max-width:470px){.library-page{width:calc(100% - 24px)}.library-tabs{width:100%;display:grid;grid-template-columns:1fr 1fr}.library-tabs button{min-width:0;padding-inline:8px}.note-compose{grid-template-columns:1fr;padding:14px}.note-compose>span{display:none}.note-compose .primary-button{width:100%;grid-column:1;justify-self:stretch}.note-card,.saved-card{padding:15px}.saved-card blockquote{min-height:0;font-size:17px}.saved-card footer{flex-wrap:wrap;gap:5px}.empty-library{min-height:270px;padding:22px 16px}.empty-library h2{font-size:21px}}
</style>
