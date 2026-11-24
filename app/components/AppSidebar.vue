<script setup lang="ts">
const route = useRoute()
const { user, checked, refresh } = useAuth()
const primaryLinks = [
  { to: '/', icon: '⌂', label: 'Home' },
  { to: '/read', icon: '▤', label: 'Read the Bible' },
  { to: '/timeline', icon: '↝', label: 'Bible timeline' },
  { to: '/discover', icon: '⌕', label: 'Discover' },
  { to: '/quiz', icon: '✳', label: 'Quizzes' },
]
const learningLinks = [
  { to: '/study', icon: '▧', label: 'Study plans' },
  { to: '/notes', icon: '✎', label: 'Notes & saved' },
  { to: '/progress', icon: '◷', label: 'My progress' },
]
onMounted(async () => { if (!checked.value) await refresh() })
</script>

<template>
  <aside class="sidebar">
    <NuxtLink class="brand" to="/">
      <span class="brand-mark">✳</span>
      <span><strong>BibleConnect</strong><small>READ · REFLECT · GROW</small></span>
    </NuxtLink>
    <span class="nav-label">EXPLORE</span>
    <nav>
      <NuxtLink v-for="link in primaryLinks" :key="link.to" :to="link.to" :class="{ active: route.path === link.to }">
        <span class="nav-icon">{{ link.icon }}</span>{{ link.label }}
      </NuxtLink>
    </nav>
    <span class="nav-label learn-label">LEARN</span>
    <nav>
      <NuxtLink v-for="link in learningLinks" :key="link.to" :to="link.to" :class="{ active: route.path === link.to }">
        <span class="nav-icon">{{ link.icon }}</span>{{ link.label }}
      </NuxtLink>
    </nav>
    <NuxtLink class="profile" to="/account">
      <span class="avatar">{{ user?.name?.charAt(0).toUpperCase() || 'G' }}</span>
      <span><strong>{{ user?.name || 'Guest reader' }}</strong><small>{{ user ? 'Sync is active' : 'No account needed' }}</small></span>
      <span class="profile-action" :aria-label="user ? 'Open account' : 'Sign in'">{{ user ? '○' : '↪' }}</span>
    </NuxtLink>
  </aside>
</template>

<style scoped>
.sidebar { position: fixed; z-index: 10; inset: 0 auto 0 0; width: var(--sidebar); display: flex; flex-direction: column; padding: 26px 17px 16px; border-right: 1px solid var(--line); background: var(--surface); color: var(--text); transition: background-color .2s, border-color .2s; }
.brand { display: flex; align-items: center; gap: 11px; padding: 0 9px 32px; }
.brand-mark { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 10px; background: var(--accent-soft); color: var(--accent); font-size: 18px; }
.brand strong, .brand small, .profile strong, .profile small { display: block; }
.brand strong { font-size: 18px; }
.brand small { margin-top: 3px; color: var(--muted); font-size: 10px; letter-spacing: 1.1px; white-space: nowrap; }
.nav-label { padding: 0 12px; margin-bottom: 8px; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: 1.25px; }
.learn-label { margin-top: 23px; }
nav { display: grid; gap: 3px; }
nav a { min-height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 12px; border-radius: 8px; color: var(--muted); font-size: 14px; transition: .2s; }
nav a:hover { background: var(--surface-3); color: var(--text); transform: translateX(2px); }
nav a.active { background: var(--accent-soft); color: var(--accent-bright); font-weight: 600; }
.nav-icon { width: 18px; color: var(--muted); text-align: center; font-size: 18px; }
.active .nav-icon { color: var(--accent); }
.profile { display: flex; align-items: center; gap: 9px; margin-top: auto; padding: 14px 5px 2px; border-top: 1px solid var(--line); }
.avatar { width: 34px; height: 34px; display: grid; flex: 0 0 auto; place-items: center; border-radius: 50%; background: #dfe5eb; color: #111217; font-size: 14px; font-weight: 700; }
.profile > span:nth-child(2) { flex: 1; }
.profile strong { font-size: 14px; }
.profile small { color: var(--muted); font-size: 11px; }
.profile-action { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 8px; color: var(--accent); }
@media (max-width: 850px) { .sidebar { display: none; } }
</style>
