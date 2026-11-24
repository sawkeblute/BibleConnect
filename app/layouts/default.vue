<script setup lang="ts">
const route = useRoute()
useHead({ title: computed(() => (route.meta.title as string) || 'Home') })

const isSidebarCollapsed = ref(false)
const isDrawerOpen = ref(false)
const isCompactViewport = ref(false)
const isAccountRoute = computed(() => route.path === '/account')
const usesDrawer = computed(() => isCompactViewport.value || isAccountRoute.value)
let mediaQuery: MediaQueryList | undefined

function syncViewport(event: MediaQueryList | MediaQueryListEvent) {
  isCompactViewport.value = event.matches
  if (!event.matches) isDrawerOpen.value = false
}

function toggleSidebar() {
  if (usesDrawer.value) {
    isDrawerOpen.value = !isDrawerOpen.value
    return
  }
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  localStorage.setItem('bibleconnect-sidebar-collapsed', String(isSidebarCollapsed.value))
}

function closeDrawer() {
  isDrawerOpen.value = false
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') closeDrawer()
}

watch(() => route.fullPath, closeDrawer)

onMounted(() => {
  isSidebarCollapsed.value = localStorage.getItem('bibleconnect-sidebar-collapsed') === 'true'
  mediaQuery = window.matchMedia('(max-width: 850px)')
  syncViewport(mediaQuery)
  mediaQuery.addEventListener('change', syncViewport)
  window.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener('change', syncViewport)
  window.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isSidebarCollapsed, 'drawer-open': isDrawerOpen, 'focus-route': isAccountRoute }">
    <AppSidebar
      :collapsed="isSidebarCollapsed"
      :drawer-open="isDrawerOpen"
      :overlay-mode="usesDrawer"
      @close="closeDrawer"
    />
    <main class="main-area">
      <AppHeader
        :sidebar-open="usesDrawer ? isDrawerOpen : !isSidebarCollapsed"
        :drawer-mode="usesDrawer"
        @toggle-sidebar="toggleSidebar"
      />
      <slot />
    </main>
    <nav class="mobile-nav" aria-label="Primary navigation">
      <NuxtLink to="/"><AppIcon name="home" /><span>Home</span></NuxtLink>
      <NuxtLink to="/read"><AppIcon name="book" /><span>Read</span></NuxtLink>
      <NuxtLink to="/timeline"><AppIcon name="timeline" /><span>Timeline</span></NuxtLink>
      <NuxtLink to="/quiz"><AppIcon name="quiz" /><span>Quiz</span></NuxtLink>
    </nav>
  </div>
</template>

<style scoped>
.mobile-nav { display: none; }
.main-area { transition: margin-left .22s ease; }
@media (max-width: 850px) {
  .main-area { padding-bottom: calc(68px + env(safe-area-inset-bottom)); }
  .mobile-nav { position: fixed; z-index: 20; inset: auto 12px max(10px, env(safe-area-inset-bottom)); height: 58px; display: grid; grid-template-columns: repeat(4, 1fr); padding: 5px; border: 1px solid var(--line); border-radius: 14px; background: color-mix(in srgb, var(--surface) 92%, transparent); box-shadow: 0 14px 40px rgb(0 0 0 / .25); backdrop-filter: blur(18px); }
  .mobile-nav a { display: grid; place-items: center; align-content: center; gap: 3px; border-radius: 10px; color: var(--muted); font-size: 18px; }
  .mobile-nav span { font-size: 12px; font-weight: 700; letter-spacing: .5px; }
  .mobile-nav a.router-link-active { background: var(--accent-soft); color: var(--accent); }
  .focus-route .main-area { padding-bottom: 0; }
  .focus-route .mobile-nav { display: none; }
}
@media (max-width: 380px) {
  .mobile-nav { inset-inline: 8px; height: 56px; }
  .mobile-nav span { font-size: 10px; letter-spacing: .2px; }
}
</style>
