<script setup lang="ts">
defineProps<{ sidebarOpen: boolean; drawerMode: boolean }>()
const emit = defineEmits<{ toggleSidebar: [] }>()
const route = useRoute()
const { isLight, initializeTheme, toggleTheme } = useTheme()
const { user, checked, refresh } = useAuth()
const pageTitle = computed(() => (route.meta.title as string) || 'Home')
onMounted(async () => { initializeTheme(); if (!checked.value) await refresh() })
</script>

<template>
  <header class="topbar">
    <div class="topbar-start">
      <button
        type="button"
        class="sidebar-toggle"
        :aria-label="drawerMode ? (sidebarOpen ? 'Close navigation menu' : 'Open navigation menu') : (sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar')"
        :aria-expanded="sidebarOpen"
        aria-controls="app-sidebar"
        @click="emit('toggleSidebar')"
      ><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span></button>
      <div class="breadcrumb"><span>BibleConnect</span><i>/</i><strong>{{ pageTitle }}</strong></div>
    </div>
    <div class="actions">
      <NuxtLink class="search" to="/discover"><AppIcon name="search" /> <span>Search Scripture</span></NuxtLink>
      <button type="button" :aria-label="isLight ? 'Switch to dark mode' : 'Switch to light mode'" @click="toggleTheme"><AppIcon :name="isLight ? 'moon' : 'sun'" /></button>
      <NuxtLink class="avatar" to="/account" :aria-label="user ? `${user.name}'s account` : 'Sign in or create an account'">{{ user?.name?.charAt(0).toUpperCase() || 'G' }}</NuxtLink>
    </div>
  </header>
</template>

<style scoped>
.topbar { height: 68px; position: sticky; z-index: 8; top: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 42px; border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(16px); }
.topbar-start { min-width: 0; display: flex; align-items: center; gap: 14px; }
.sidebar-toggle { width: 38px; height: 38px; display: grid; place-content: center; gap: 4px; padding: 0; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); color: var(--muted); }
.sidebar-toggle span { width: 16px; height: 1.5px; border-radius: 2px; background: currentColor; transition: width .18s, transform .18s; }
.sidebar-toggle span:nth-child(2) { width: 11px; }
.sidebar-toggle:hover { border-color: color-mix(in srgb, var(--accent) 55%, var(--line)); background: var(--accent-soft); color: var(--accent); }
.breadcrumb { display: flex; align-items: center; gap: 10px; color: var(--muted); font-size: 14px; }
.breadcrumb i { color: var(--line); font-style: normal; }
.breadcrumb strong { color: var(--text); font-weight: 500; }
.actions { display: flex; align-items: center; gap: 10px; }
.search { min-height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--muted); font-size: 13px; }
.actions button { width: 38px; height: 38px; display: grid; place-items: center; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font-size: 19px; }
.actions button:hover { background: var(--surface-3); color: var(--text); }
.avatar { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: #dfe5eb; color: #111217; font-size: 14px; font-weight: 700; }
@media (max-width: 850px) { .topbar { padding: 0 22px; } }
@media (max-width: 580px) { .topbar { padding: 0 14px; } .breadcrumb > span, .breadcrumb i { display: none; } .search span { display: none; } .search { width: 38px; justify-content: center; padding: 0; } }
@media (max-width: 420px) { .topbar { gap: 8px; padding-inline: 10px; } .topbar-start { flex: 1; gap: 8px; overflow: hidden; } .breadcrumb { min-width: 0; } .breadcrumb strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .actions { flex: 0 0 auto; gap: 4px; } }
@media (max-width: 350px) { .breadcrumb { display: none; } }
</style>
