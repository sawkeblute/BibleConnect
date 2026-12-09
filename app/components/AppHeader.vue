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
      <button class="theme-control" type="button" :aria-label="isLight ? 'Switch to dark mode' : 'Switch to light mode'" :title="isLight ? 'Switch to dark mode' : 'Switch to light mode'" @click="toggleTheme">
        <AppIcon :name="isLight ? 'moon' : 'sun'" /><span>{{ isLight ? 'Dark mode' : 'Light mode' }}</span>
      </button>
      <NuxtLink class="profile-control" to="/profile" :aria-label="user ? `Open ${user.name}'s profile` : 'Open guest profile'" title="Open profile settings">
        <span class="profile-initial" aria-hidden="true">{{ user?.name?.charAt(0).toUpperCase() || 'G' }}</span><span>Profile</span>
      </NuxtLink>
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
.actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.theme-control, .profile-control { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 9px; padding: 6px 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); color: var(--text); font-size: 13px; font-weight: 600; white-space: nowrap; text-decoration: none; transition: background .18s, border-color .18s; }
.theme-control :deep(svg) { width: 20px; height: 20px; flex-shrink: 0; }
.profile-initial { width: 28px; height: 28px; display: grid; place-items: center; flex-shrink: 0; border-radius: 50%; background: var(--accent-soft); color: var(--accent-bright); border: 1px solid color-mix(in srgb, var(--accent-bright) 35%, var(--line)); font-size: 13px; font-weight: 700; }
.theme-control:hover, .profile-control:hover { background: var(--surface-2); border-color: var(--accent-bright); }
.theme-control:focus-visible, .profile-control:focus-visible { outline: 2px solid var(--accent-bright); outline-offset: 3px; }
.profile-control.router-link-active { border-color: var(--accent-bright); }
@media (prefers-reduced-motion: reduce) { .theme-control, .profile-control { transition: none; } }
@media (max-width: 850px) { .topbar { padding: 0 22px; } }
@media (max-width: 580px) { .topbar { padding: 0 14px; } .breadcrumb > span, .breadcrumb i { display: none; } .theme-control, .profile-control { gap: 6px; padding-inline: 8px; font-size: 11px; } .actions { gap: 6px; } }
@media (max-width: 420px) { .topbar { gap: 8px; padding-inline: 10px; } .topbar-start { flex: 1; gap: 8px; overflow: hidden; } .breadcrumb { min-width: 0; } .breadcrumb strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .actions { flex: 0 0 auto; gap: 4px; } }
@media (max-width: 350px) { .breadcrumb { display: none; } }
</style>
