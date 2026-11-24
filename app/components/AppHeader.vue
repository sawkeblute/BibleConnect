<script setup lang="ts">
const route = useRoute()
const { isLight, initializeTheme, toggleTheme } = useTheme()
const { user, checked, refresh } = useAuth()
const pageTitle = computed(() => (route.meta.title as string) || 'Home')
onMounted(async () => { initializeTheme(); if (!checked.value) await refresh() })
</script>

<template>
  <header class="topbar">
    <div class="breadcrumb"><span>BibleConnect</span><i>/</i><strong>{{ pageTitle }}</strong></div>
    <div class="actions">
      <NuxtLink class="search" to="/discover">⌕ <span>Search Scripture</span></NuxtLink>
      <button type="button" :aria-label="isLight ? 'Switch to dark mode' : 'Switch to light mode'" @click="toggleTheme">{{ isLight ? '◐' : '☼' }}</button>
      <NuxtLink class="avatar" to="/account" :aria-label="user ? `${user.name}'s account` : 'Sign in or create an account'">{{ user?.name?.charAt(0).toUpperCase() || 'G' }}</NuxtLink>
    </div>
  </header>
</template>

<style scoped>
.topbar { height: 68px; position: sticky; z-index: 8; top: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 42px; border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(16px); }
.breadcrumb { display: flex; align-items: center; gap: 10px; color: var(--muted); font-size: 14px; }
.breadcrumb i { color: var(--line); font-style: normal; }
.breadcrumb strong { color: var(--text); font-weight: 500; }
.actions { display: flex; align-items: center; gap: 10px; }
.search { min-height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--muted); font-size: 13px; }
.actions button { width: 38px; height: 38px; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font-size: 17px; }
.actions button:hover { background: var(--surface-3); color: var(--text); }
.avatar { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: #dfe5eb; color: #111217; font-size: 14px; font-weight: 700; }
@media (max-width: 850px) { .topbar { padding: 0 22px; } }
@media (max-width: 580px) { .search span { display: none; } .search { width: 38px; justify-content: center; padding: 0; } }
</style>
