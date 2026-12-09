<script setup lang="ts">
definePageMeta({ title: 'Home' })
useSeoMeta({ title: 'Home', description: 'Read and explore all 66 books of the Bible freely with BibleConnect.' })

const features = [
  { label: '66 BOOKS', title: 'Read the Bible', icon: 'book', to: '/read' },
  { label: '27 STORIES', title: 'Explore the timeline', icon: 'timeline', to: '/timeline' },
  { label: 'LEARN MORE', title: 'Take a quiz', icon: 'quiz', to: '/quiz' },
]
</script>

<template>
  <div class="home-page page-wrap">
    <section class="hero surface" aria-labelledby="home-heading">
      <div class="hero-content">
        <div class="eyebrow">WELCOME TO BIBLECONNECT</div>
        <h1 id="home-heading">The Bible, <em>open to everyone.</em></h1>
        <p>Read, explore, and learn at your own pace.</p>
        <div class="hero-actions">
          <NuxtLink class="primary-button" to="/read">Start reading <span aria-hidden="true">→</span></NuxtLink>
          <NuxtLink class="outline-button" to="/study">Plan a reading</NuxtLink>
        </div>
        <span class="guest-note">No account needed</span>
      </div>
      <div class="story-orbit" aria-hidden="true"><span>66</span><small>BOOKS</small></div>
    </section>

    <section class="feature-grid" aria-label="Explore BibleConnect">
      <NuxtLink v-for="feature in features" :key="feature.to" class="feature-card surface" :to="feature.to">
        <span class="feature-icon"><AppIcon :name="feature.icon" /></span>
        <span class="feature-label">{{ feature.label }}</span>
        <h2>{{ feature.title }} <span aria-hidden="true">→</span></h2>
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.home-page { padding-top: 38px; }
.hero { min-height: 360px; display: flex; align-items: center; margin-top: 0; }
.hero-content { max-width: 610px; }
.hero h1 { margin: 18px 0 9px; font-size: clamp(39px, 4.3vw, 58px); line-height: 1.08; }
.hero p { margin: 0; font-size: 17px; }
.hero-actions { margin-top: 24px; }
.guest-note { display: inline-block; margin-top: 18px; color: var(--muted); font-size: 12px; font-weight: 700; letter-spacing: .3px; }
.feature-grid { margin-top: 15px; }
.feature-card { min-height: 160px; display: flex; flex-direction: column; align-items: flex-start; padding: 20px; }
.feature-icon { width: 44px; height: 44px; display: grid; place-items: center; border: 1px solid color-mix(in srgb, var(--accent) 24%, transparent); border-radius: 12px; background: var(--accent-soft); color: var(--accent-bright); }
.feature-icon :deep(svg) { width: 24px; height: 24px; }
.feature-label { margin-top: 16px; color: var(--accent-bright); font-size: 11px; font-weight: 800; letter-spacing: 1px; }
.feature-card h2 { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 6px 0 0; font: 500 21px/1.3 var(--serif); }
.feature-card h2 span { color: var(--accent-bright); font: 500 18px var(--sans); }
.story-orbit { position: absolute; z-index: 1; right: 104px; top: 92px; width: 128px; height: 128px; display: grid; place-items: center; align-content: center; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ff6577, #ef233c 42%, #611a26 100%); color: white; box-shadow: 0 28px 70px rgb(239 35 60 / .28); transform: rotate(-6deg); }
.story-orbit::after { position: absolute; inset: -31px -53px; border: 1px solid color-mix(in srgb, var(--accent) 48%, transparent); border-radius: 50%; content: ''; transform: rotate(38deg); }
.story-orbit span { font: 500 42px/1 var(--serif); }
.story-orbit small { margin-top: 5px; font-size: 12px; font-weight: 700; letter-spacing: 2px; }
@media (max-width: 1050px) { .story-orbit { right: 58px; transform: scale(.82); } .hero-content { max-width: 62%; } }
@media (max-width: 650px) { .story-orbit { display: none; } .hero-content { max-width: none; } .home-page { padding-top: 20px; }.hero { min-height: 300px; }.feature-card { min-height: 125px; } }
</style>
