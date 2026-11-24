<script setup lang="ts">
defineProps<{ eyebrow: string; title: string; description: string; nextStep: string }>()
</script>

<template>
  <div class="page-wrap">
    <div class="route-intro">
      <div class="eyebrow">{{ eyebrow }}</div>
      <h1>{{ title }}</h1>
      <p class="welcome-copy">{{ description }}</p>
    </div>
    <section class="placeholder-panel surface">
      <div><h2>Migration prepared</h2><p>{{ nextStep }}</p><NuxtLink class="outline-button" to="/">Return home</NuxtLink></div>
    </section>
  </div>
</template>
