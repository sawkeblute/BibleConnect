<script setup lang="ts">
const route = useRoute()
useHead({ title: computed(() => (route.meta.title as string) || 'Home') })
const { user, checked } = useAuth()
const { initialize: initializePersonalData } = usePersonalData()
watch([checked, user], ([ready]) => { if (ready) initializePersonalData() })

const isSidebarCollapsed = ref(false)
const isDrawerOpen = ref(false)
const isCompactViewport = ref(false)
const isAccountRoute = computed(() => route.path === '/account')
const usesDrawer = computed(() => isCompactViewport.value)
const quickRoutes = ['/', '/read', '/timeline', '/quiz']
const isMoreRoute = computed(() => !quickRoutes.includes(route.path))
let mediaQuery: MediaQueryList | undefined
let drawerTrigger: HTMLElement | null = null

function syncViewport(event: MediaQueryList | MediaQueryListEvent) {
  isCompactViewport.value = event.matches
  if (!event.matches) closeDrawer()
}

function toggleSidebar(event?: Event) {
  if (usesDrawer.value) {
    if (isDrawerOpen.value) {
      closeDrawer()
      return
    }
    drawerTrigger = event?.currentTarget instanceof HTMLElement
      ? event.currentTarget
      : document.querySelector<HTMLElement>('.sidebar-toggle')
    isDrawerOpen.value = true
    nextTick(() => document.querySelector<HTMLElement>('#app-sidebar a')?.focus())
    return
  }
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  localStorage.setItem('bibleconnect-sidebar-collapsed', String(isSidebarCollapsed.value))
}

function closeDrawer() {
  if (!isDrawerOpen.value) return
  const active = document.activeElement
  const sidebar = document.getElementById('app-sidebar')
  const backdrop = document.querySelector('.sidebar-backdrop')
  if (active instanceof HTMLElement && (sidebar?.contains(active) || backdrop?.contains(active))) {
    const trigger = drawerTrigger?.isConnected ? drawerTrigger : document.querySelector<HTMLElement>('.sidebar-toggle')
    trigger?.focus({ preventScroll: true })
  }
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
      v-if="!isAccountRoute"
      :collapsed="isSidebarCollapsed"
      :drawer-open="isDrawerOpen"
      :overlay-mode="usesDrawer"
      @close="closeDrawer"
    />
    <main class="main-area">
      <AppHeader
        v-if="!isAccountRoute"
        :sidebar-open="usesDrawer ? isDrawerOpen : !isSidebarCollapsed"
        :drawer-mode="usesDrawer"
        @toggle-sidebar="toggleSidebar"
      />
      <slot />
    </main>
    <nav v-if="!isAccountRoute" class="mobile-nav" aria-label="Primary navigation">
      <NuxtLink to="/"><AppIcon name="home" /><span>Home</span></NuxtLink>
      <NuxtLink to="/read"><AppIcon name="book" /><span>Read</span></NuxtLink>
      <NuxtLink to="/timeline"><AppIcon name="timeline" /><span>Timeline</span></NuxtLink>
      <NuxtLink to="/quiz"><AppIcon name="quiz" /><span>Quiz</span></NuxtLink>
      <button type="button" :class="{ active: isDrawerOpen || isMoreRoute }" :aria-expanded="isDrawerOpen" aria-controls="app-sidebar" aria-label="More pages" @click="toggleSidebar">
        <AppIcon name="more" /><span>More</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.mobile-nav { display: none; }
.main-area { transition: margin-left .22s ease; }
@media (max-width: 850px) {
  .main-area { padding-bottom: calc(80px + env(safe-area-inset-bottom)); }
  .mobile-nav { position: fixed; z-index: 20; inset: auto 12px max(10px, env(safe-area-inset-bottom)); height: 62px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: 5px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); box-shadow: 0 14px 40px rgb(0 0 0 / .25); }
  .mobile-nav a, .mobile-nav button { min-width: 0; display: grid; place-items: center; align-content: center; gap: 3px; padding: 0 2px; border: 0; border-radius: 10px; background: transparent; color: var(--muted); font-size: 19px; line-height: 1; }
  .mobile-nav span { font-size: 12px; font-weight: 700; letter-spacing: .5px; }
  .mobile-nav a.router-link-active, .mobile-nav button.active { background: var(--accent-soft); color: var(--accent-bright); }
  .mobile-nav a:hover, .mobile-nav button:hover { background: var(--surface-3); color: var(--text); }
  .mobile-nav a.router-link-active:hover, .mobile-nav button.active:hover { background: var(--accent-soft); color: var(--accent-bright); }
  .focus-route .main-area { padding-bottom: 0; }
  .focus-route .mobile-nav { display: none; }
}
@media (max-width: 380px) {
  .mobile-nav { inset-inline: 8px; }
  .mobile-nav span { font-size: 11px; letter-spacing: .1px; }
}
</style>
