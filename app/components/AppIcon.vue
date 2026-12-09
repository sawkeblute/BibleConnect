<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <svg class="app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g v-if="name === 'brand'">
      <path d="M3.5 5.5c2.8-.9 5.6-.4 8.5 1.6v13c-2.9-2-5.7-2.5-8.5-1.6z" />
      <path d="M20.5 5.5c-2.8-.9-5.6-.4-8.5 1.6v13c2.9-2 5.7-2.5 8.5-1.6z" />
      <path d="M12 7.1v13" />
    </g>
    <g v-else-if="name === 'home'">
      <path d="M4.5 10.5 12 4l7.5 6.5v8.3a1.7 1.7 0 0 1-1.7 1.7H6.2a1.7 1.7 0 0 1-1.7-1.7Z" fill="currentColor" fill-opacity=".12" stroke="none" />
      <path d="m2.8 10.6 8.1-7a1.7 1.7 0 0 1 2.2 0l8.1 7M5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9" />
      <path d="M9.4 20.5v-6.7h5.2v6.7" />
    </g>
    <g v-else-if="name === 'book'">
      <path d="M3.5 5.2c3.2-.8 6-.2 8.5 1.6v12.5c-2.5-1.8-5.3-2.4-8.5-1.6ZM20.5 5.2c-3.2-.8-6-.2-8.5 1.6v12.5c2.5-1.8 5.3-2.4 8.5-1.6Z" fill="currentColor" fill-opacity=".12" stroke="none" />
      <path d="M3.5 5.2c3.2-.8 6-.2 8.5 1.6 2.5-1.8 5.3-2.4 8.5-1.6v12.5c-3.2-.8-6-.2-8.5 1.6-2.5-1.8-5.3-2.4-8.5-1.6Z" />
      <path d="M12 6.8v12.5M6.3 9.4c1.1-.1 2.2.1 3.1.5M14.6 9.9c.9-.4 2-.6 3.1-.5" />
    </g>
    <g v-else-if="name === 'timeline'">
      <path d="M6 3.2v17.6" />
      <circle cx="6" cy="5.3" r="2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="18.7" r="2" fill="currentColor" stroke="none" />
      <path d="M11 5.3h9M11 12h6.5M11 18.7h9" />
    </g>
    <g v-else-if="name === 'search'">
      <circle cx="10.4" cy="10.4" r="6.6" fill="currentColor" fill-opacity=".1" />
      <path d="m15.3 15.3 5 5" stroke-width="2.4" />
    </g>
    <g v-else-if="name === 'quiz'">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4.5" fill="currentColor" fill-opacity=".1" />
      <path d="M9.3 9a2.8 2.8 0 1 1 3.6 2.7c-1 .4-1.1 1.1-1.1 2" />
      <circle cx="11.8" cy="17.1" r="1" fill="currentColor" stroke="none" />
    </g>
    <g v-else-if="name === 'study'">
      <rect x="3.5" y="4" width="17" height="16.5" rx="2.5" fill="currentColor" fill-opacity=".1" />
      <path d="M3.5 9h17M8 2.5v3M16 2.5v3" />
      <path d="m8 14.3 2.5 2.4 5.6-5.5" stroke-width="2.2" />
    </g>
    <g v-else-if="name === 'notes'">
      <path d="M5 3.5h10l4 4v13H5z" fill="currentColor" fill-opacity=".1" />
      <path d="M15 3.5v4h4M8 11h7M8 15h4" />
      <path d="m14.6 17.9 3.5-3.5 1.5 1.5-3.5 3.5-2 .5z" fill="currentColor" fill-opacity=".22" />
    </g>
    <g v-else-if="name === 'progress'">
      <rect x="3.5" y="12" width="3.5" height="8" rx=".7" fill="currentColor" fill-opacity=".3" stroke="none" />
      <rect x="10.2" y="8.5" width="3.5" height="11.5" rx=".7" fill="currentColor" fill-opacity=".45" stroke="none" />
      <rect x="16.9" y="5" width="3.5" height="15" rx=".7" fill="currentColor" fill-opacity=".65" stroke="none" />
      <path d="M2.5 20.5h19M4 8.2l5.2-3.6 4 2 5.8-3.1" />
    </g>
    <g v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c.7-4.1 3.2-6.2 7.5-6.2s6.8 2.1 7.5 6.2" />
    </g>
    <g v-else-if="name === 'login'">
      <path d="M14.5 4H20v16h-5.5" />
      <path d="M11 8.5 14.5 12 11 15.5M14.5 12H4" />
    </g>
    <g v-else-if="name === 'logout'">
      <path d="M9.5 4H4v16h5.5" />
      <path d="M13 8.5 16.5 12 13 15.5M16.5 12H7" />
    </g>
    <g v-else-if="name === 'lock'">
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </g>
    <g v-else-if="name === 'eye'">
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </g>
    <g v-else-if="name === 'eye-off'">
      <path d="M3 3l18 18" />
      <path d="M10.6 5.6A10 10 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-2.8 3.6M6.2 6.7C3.8 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.3 0 2.5-.3 3.6-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </g>
    <g v-else-if="name === 'more'">
      <circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".1" />
      <circle cx="7.5" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </g>
    <g v-else-if="name === 'sun'">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </g>
    <g v-else-if="name === 'moon'">
      <path d="M20.2 15.2A8.6 8.6 0 0 1 8.8 3.8 8.7 8.7 0 1 0 20.2 15.2Z" />
    </g>
  </svg>
</template>

<style scoped>
.app-icon { width: 1em; height: 1em; display: block; flex: 0 0 auto; }
</style>
