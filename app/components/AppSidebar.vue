<script setup lang="ts">
defineProps<{ collapsed: boolean; drawerOpen: boolean; overlayMode: boolean }>()
const emit = defineEmits<{ close: [] }>()
const route = useRoute()
const { user, checked, refresh } = useAuth()
const primaryLinks = [
  { to: '/', icon: 'home', label: 'Home' },
  { to: '/read', icon: 'book', label: 'Read the Bible' },
  { to: '/timeline', icon: 'timeline', label: 'Bible timeline' },
  { to: '/discover', icon: 'search', label: 'Discover' },
  { to: '/quiz', icon: 'quiz', label: 'Quizzes' },
]
const learningLinks = [
  { to: '/study', icon: 'study', label: 'Study plans' },
  { to: '/notes', icon: 'notes', label: 'Notes & saved' },
  { to: '/progress', icon: 'progress', label: 'My progress' },
]
onMounted(async () => { if (!checked.value) await refresh() })
</script>

<template>
  <button v-if="overlayMode" type="button" class="sidebar-backdrop" :class="{ visible: drawerOpen }" aria-label="Close navigation menu" :tabindex="drawerOpen ? 0 : -1" @click="emit('close')"></button>
  <aside id="app-sidebar" class="sidebar" :class="{ collapsed, open: drawerOpen, overlay: overlayMode }" :inert="overlayMode && !drawerOpen">
    <NuxtLink class="brand" to="/" :title="collapsed ? 'BibleConnect home' : undefined" @click="emit('close')">
      <span class="brand-mark"><AppIcon name="brand" /></span>
      <span class="brand-copy"><strong>BibleConnect</strong><small>READ · REFLECT · GROW</small></span>
    </NuxtLink>
    <span class="nav-label">EXPLORE</span>
    <nav>
      <NuxtLink v-for="link in primaryLinks" :key="link.to" :to="link.to" :class="{ active: route.path === link.to }" :title="collapsed ? link.label : undefined" @click="emit('close')">
        <span class="nav-icon"><AppIcon :name="link.icon" /></span><span class="nav-text">{{ link.label }}</span>
      </NuxtLink>
    </nav>
    <span class="nav-label learn-label">LEARN</span>
    <nav>
      <NuxtLink v-for="link in learningLinks" :key="link.to" :to="link.to" :class="{ active: route.path === link.to }" :title="collapsed ? link.label : undefined" @click="emit('close')">
        <span class="nav-icon"><AppIcon :name="link.icon" /></span><span class="nav-text">{{ link.label }}</span>
      </NuxtLink>
    </nav>
    <NuxtLink class="profile" to="/profile" :title="collapsed ? (user?.name || 'Guest reader') : undefined" @click="emit('close')">
      <span class="avatar">{{ user?.name?.charAt(0).toUpperCase() || 'G' }}</span>
      <span class="profile-copy"><strong>{{ user?.name || 'Guest reader' }}</strong><small>{{ user ? 'Sync is active' : 'No account needed' }}</small></span>
      <span class="profile-action" aria-hidden="true"><AppIcon name="user" /></span>
    </NuxtLink>
  </aside>
</template>

<style scoped>
.sidebar { position: fixed; z-index: 30; inset: 0 auto 0 0; width: var(--active-sidebar); display: flex; flex-direction: column; padding: 26px 17px 16px; border-right: 1px solid var(--line); background: var(--surface); color: var(--text); box-shadow: none; overflow: hidden; transition: width .22s ease, padding .22s ease, background-color .2s, border-color .2s, transform .22s ease, box-shadow .22s ease; }
.sidebar-backdrop { position: fixed; z-index: 29; inset: 0; border: 0; background: rgb(17 18 23 / .58); opacity: 0; pointer-events: none; transition: opacity .22s ease; backdrop-filter: blur(3px); }
.sidebar-backdrop.visible { opacity: 1; pointer-events: auto; }
.brand { display: flex; align-items: center; gap: 11px; padding: 0 9px 32px; }
.brand-mark { width: 38px; height: 38px; display: grid; flex: 0 0 auto; place-items: center; border-radius: 10px; background: var(--accent-soft); color: var(--accent); font-size: 21px; }
.brand-copy, .nav-text, .profile-copy, .nav-label, .profile-action { opacity: 1; transition: opacity .12s ease; }
.brand strong, .brand small, .profile strong, .profile small { display: block; }
.brand strong { font-size: 18px; }
.brand small { margin-top: 3px; color: var(--muted); font-size: 10px; letter-spacing: 1.1px; white-space: nowrap; }
.nav-label { padding: 0 12px; margin-bottom: 8px; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: 1.25px; }
.learn-label { margin-top: 23px; }
nav { display: grid; gap: 3px; }
nav a { min-height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 12px; border-radius: 8px; color: var(--muted); font-size: 14px; transition: .2s; }
nav a:hover { background: var(--surface-3); color: var(--text); transform: translateX(2px); }
nav a.active { background: var(--accent-soft); color: var(--accent-bright); font-weight: 600; }
.nav-icon { width: 30px; height: 30px; display: grid; flex: 0 0 auto; place-items: center; border: 1px solid var(--line); border-radius: 9px; background: var(--surface-2); color: var(--text); font-size: 20px; transition: background .2s, color .2s, border-color .2s; }
nav a:hover .nav-icon { border-color: color-mix(in srgb, var(--accent) 38%, var(--line)); color: var(--accent-bright); }
.active .nav-icon { border-color: color-mix(in srgb, var(--accent) 34%, transparent); background: var(--accent-soft); color: var(--accent-bright); }
.profile { display: flex; align-items: center; gap: 9px; margin-top: auto; padding: 14px 5px 2px; border-top: 1px solid var(--line); }
.avatar { width: 34px; height: 34px; display: grid; flex: 0 0 auto; place-items: center; border-radius: 50%; background: #dfe5eb; color: #111217; font-size: 14px; font-weight: 700; }
.profile-copy { min-width: 0; flex: 1; }
.profile strong { font-size: 14px; }
.profile small { color: var(--muted); font-size: 11px; }
.profile-action { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 8px; color: var(--accent); font-size: 19px; }
.sidebar.collapsed { padding-inline: 10px; }
.sidebar.collapsed .brand { justify-content: center; gap: 0; padding-inline: 0; }
.sidebar.collapsed .brand-copy, .sidebar.collapsed .nav-text, .sidebar.collapsed .profile-copy, .sidebar.collapsed .nav-label, .sidebar.collapsed .profile-action { width: 0; opacity: 0; overflow: hidden; pointer-events: none; }
.sidebar.collapsed nav a { justify-content: center; gap: 0; padding-inline: 0; }
.sidebar.collapsed nav a:hover { transform: none; }
.sidebar.collapsed .nav-icon { width: 34px; height: 34px; font-size: 22px; }
.sidebar.collapsed .profile { width: 100%; justify-content: center; gap: 0; padding-inline: 0; }
.sidebar.collapsed:not(.overlay) .brand-copy, .sidebar.collapsed:not(.overlay) .nav-text, .sidebar.collapsed:not(.overlay) .profile-copy, .sidebar.collapsed:not(.overlay) .nav-label, .sidebar.collapsed:not(.overlay) .profile-action { display: none; }
.sidebar.collapsed:not(.overlay) .learn-label + nav { margin-top: 14px; }
.sidebar.overlay { width: min(300px, calc(100vw - 48px)); padding: 24px 17px 18px; box-shadow: 18px 0 55px rgb(0 0 0 / .28); transform: translateX(-105%); }
.sidebar.overlay.open { transform: translateX(0); }
.sidebar.overlay.collapsed { padding-inline: 17px; }
.sidebar.overlay.collapsed .brand { justify-content: flex-start; gap: 11px; padding-inline: 9px; }
.sidebar.overlay.collapsed .brand-copy, .sidebar.overlay.collapsed .nav-text, .sidebar.overlay.collapsed .profile-copy, .sidebar.overlay.collapsed .nav-label, .sidebar.overlay.collapsed .profile-action { width: auto; opacity: 1; overflow: visible; pointer-events: auto; }
.sidebar.overlay.collapsed nav a { justify-content: flex-start; gap: 12px; padding-inline: 12px; }
.sidebar.overlay.collapsed .nav-icon { width: 30px; height: 30px; font-size: 20px; }
.sidebar.overlay.collapsed .profile { justify-content: flex-start; gap: 9px; padding-inline: 5px; }
@media (max-width: 850px) {
  .sidebar { width: min(300px, calc(100vw - 48px)); padding: 24px 17px 18px; box-shadow: 18px 0 55px rgb(0 0 0 / .28); transform: translateX(-105%); }
  .sidebar.open { transform: translateX(0); }
  .sidebar.collapsed { padding-inline: 17px; }
  .sidebar.collapsed .brand { justify-content: flex-start; gap: 11px; padding-inline: 9px; }
  .sidebar.collapsed .brand-copy, .sidebar.collapsed .nav-text, .sidebar.collapsed .profile-copy, .sidebar.collapsed .nav-label, .sidebar.collapsed .profile-action { width: auto; opacity: 1; overflow: visible; pointer-events: auto; }
  .sidebar.collapsed nav a { justify-content: flex-start; gap: 12px; padding-inline: 12px; }
  .sidebar.collapsed .nav-icon { width: 30px; height: 30px; font-size: 20px; }
  .sidebar.collapsed .profile { justify-content: flex-start; gap: 9px; padding-inline: 5px; }
}
</style>
