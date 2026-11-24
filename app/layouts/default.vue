<script setup lang="ts">
const route = useRoute()
useHead({ title: computed(() => (route.meta.title as string) || 'Home') })
</script>

<template>
  <div class="app-shell">
    <AppSidebar />
    <main class="main-area">
      <AppHeader />
      <slot />
    </main>
    <nav class="mobile-nav" aria-label="Primary navigation">
      <NuxtLink to="/">⌂<span>Home</span></NuxtLink>
      <NuxtLink to="/read">▤<span>Read</span></NuxtLink>
      <NuxtLink to="/timeline">↝<span>Timeline</span></NuxtLink>
      <NuxtLink to="/quiz">✳<span>Quiz</span></NuxtLink>
    </nav>
  </div>
</template>

<style scoped>
.mobile-nav { display: none; }
@media (max-width: 850px) {
  .main-area { padding-bottom: 68px; }
  .mobile-nav { position: fixed; z-index: 20; inset: auto 12px 10px; height: 58px; display: grid; grid-template-columns: repeat(4, 1fr); padding: 5px; border: 1px solid var(--line); border-radius: 14px; background: color-mix(in srgb, var(--surface) 92%, transparent); box-shadow: 0 14px 40px rgb(0 0 0 / .25); backdrop-filter: blur(18px); }
  .mobile-nav a { display: grid; place-items: center; align-content: center; gap: 1px; border-radius: 10px; color: var(--muted); font-size: 17px; }
  .mobile-nav span { font-size: 12px; font-weight: 700; letter-spacing: .5px; }
  .mobile-nav a.router-link-active { background: var(--accent-soft); color: var(--accent); }
}
</style>
