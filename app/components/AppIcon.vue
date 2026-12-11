<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <svg class="app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g v-if="name === 'brand'">
      <path d="M3.5 5.5c2.8-.9 5.6-.4 8.5 1.6v13c-2.9-2-5.7-2.5-8.5-1.6z" />
      <path d="M20.5 5.5c-2.8-.9-5.6-.4-8.5 1.6v13c2.9-2 5.7-2.5 8.5-1.6z" />
      <path d="M12 7.1v13" />
    </g>
    <g v-else-if="name === 'home'">
      <path d="m3.5 10.8 8.5-7 8.5 7" />
      <path d="M5.5 9.5v10.7h13V9.5" />
      <path d="M9.5 20.2v-6.4h5v6.4" />
    </g>
    <g v-else-if="name === 'book'">
      <path d="M3.5 5.2c2.8-.8 5.6-.3 8.5 1.6v12.5c-2.9-1.9-5.7-2.4-8.5-1.6z" />
      <path d="M20.5 5.2c-2.8-.8-5.6-.3-8.5 1.6v12.5c2.9-1.9 5.7-2.4 8.5-1.6z" />
      <path d="M12 6.8v12.5" />
    </g>
    <g v-else-if="name === 'timeline'">
      <path d="M6 3.5v17" />
      <circle cx="6" cy="6" r="1.7" />
      <circle cx="6" cy="12" r="1.7" />
      <circle cx="6" cy="18" r="1.7" />
      <path d="M10 6h10M10 12h7M10 18h9" />
    </g>
    <g v-else-if="name === 'search'">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.6 4.6" />
    </g>
    <g v-else-if="name === 'quiz'">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="M9.6 9a2.6 2.6 0 1 1 3.3 2.5c-.9.3-.9 1-.9 1.7" />
      <path d="M12 16.8h.01" />
    </g>
    <g v-else-if="name === 'study'">
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <path d="M8 2.5v3M16 2.5v3M4 8h16" />
      <path d="m8 14 2.2 2.2L16.5 10" />
    </g>
    <g v-else-if="name === 'notes'">
      <path d="M5 3.5h10l4 4v13H5z" />
      <path d="M15 3.5v4h4M8 11h6M8 15h4" />
      <path d="m14.8 17.7 3.8-3.8 1.5 1.5-3.8 3.8-2 .5z" />
    </g>
    <g v-else-if="name === 'progress'">
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      <path d="m4 7 5-4 6 5 5-4" />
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
      <circle cx="5" cy="5" r="1.5" />
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="19" cy="5" r="1.5" />
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="19" cy="12" r="1.5" />
      <circle cx="5" cy="19" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
      <circle cx="19" cy="19" r="1.5" />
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
