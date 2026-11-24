<script setup lang="ts">
definePageMeta({ title: 'Home' })
useSeoMeta({ title: 'Home', description: 'Read and explore all 66 books of the Bible freely with BibleConnect.' })

const features = [
  { label: '66 BOOKS · ONE STORY', title: 'Read Scripture', copy: 'Choose a book and chapter without creating an account.', to: '/read' },
  { label: 'HISTORY MADE CLEAR', title: 'Explore the timeline', copy: 'Follow major biblical events in a clear, connected journey.', to: '/timeline' },
  { label: 'LEARN AT YOUR PACE', title: 'Test your knowledge', copy: 'Use focused quizzes and explanations to strengthen recall.', to: '/quiz' },
]
</script>

<template>
  <div class="page-wrap">
    <div class="eyebrow">WELCOME TO BIBLECONNECT</div>
    <h1>Scripture, made easier to <em>explore.</em></h1>
    <p class="welcome-copy">Read freely as a guest. Sign in only when you want to save progress, notes, and study activity across devices.</p>

    <section class="hero surface">
      <div class="hero-content">
        <div class="eyebrow">NO ACCOUNT REQUIRED</div>
        <h2>Begin with the Word, <em>not a login screen.</em></h2>
        <p>BibleConnect keeps reading open to everyone. Move through all 66 books, understand the wider story, and use learning tools without unnecessary barriers.</p>
        <div class="hero-actions">
          <NuxtLink class="primary-button" to="/read">Start reading <span aria-hidden="true">→</span></NuxtLink>
          <NuxtLink class="outline-button" to="/timeline">Explore the timeline</NuxtLink>
        </div>
      </div>
      <div class="story-orbit" aria-hidden="true"><span>66</span><small>BOOKS</small></div>
    </section>

    <section class="feature-grid" aria-label="BibleConnect features">
      <NuxtLink v-for="feature in features" :key="feature.to" class="feature-card surface" :to="feature.to">
        <span>{{ feature.label }}</span>
        <h3>{{ feature.title }}</h3>
        <p>{{ feature.copy }}</p>
      </NuxtLink>
    </section>

    <section class="account-note surface">
      <div><span class="note-icon">◎</span><div><h2>Your account is optional</h2><p>Guest reading stays public. Create an account only for synced notes, bookmarks, progress, and study plans.</p></div></div>
      <NuxtLink class="outline-button" to="/account">Sign in or create account</NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.story-orbit { position: absolute; z-index: 1; right: 104px; top: 92px; width: 128px; height: 128px; display: grid; place-items: center; align-content: center; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ff6577, #ef233c 42%, #611a26 100%); color: white; box-shadow: 0 28px 70px rgb(239 35 60 / .28); transform: rotate(-6deg); }
.story-orbit::after { position: absolute; inset: -31px -53px; border: 1px solid color-mix(in srgb, var(--accent) 48%, transparent); border-radius: 50%; content: ''; transform: rotate(38deg); }
.story-orbit span { font: 500 42px/1 var(--serif); }
.story-orbit small { margin-top: 5px; font-size: 12px; font-weight: 700; letter-spacing: 2px; }
.account-note { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-top: 18px; padding: 19px 21px; }
.account-note > div { display: flex; align-items: center; gap: 14px; }
.note-icon { width: 38px; height: 38px; display: grid; flex: 0 0 auto; place-items: center; border-radius: 10px; background: var(--accent-soft); color: var(--accent); }
.account-note h2 { margin: 0 0 4px; font: 500 18px var(--serif); }
.account-note p { max-width: 680px; margin: 0; color: var(--muted); font-size: 14px; }
@media (max-width: 1050px) { .story-orbit { right: 58px; transform: scale(.82); } .hero-content { max-width: 62%; } }
@media (max-width: 650px) { .story-orbit { display: none; } .hero-content { max-width: none; } .account-note { align-items: stretch; flex-direction: column; } }
@media (max-width: 420px) { .account-note { gap: 17px; padding: 17px; } .account-note > div { align-items: flex-start; } .account-note .outline-button { width: 100%; } }
</style>
