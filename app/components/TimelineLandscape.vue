<script setup lang="ts">
defineProps<{ era: string }>()
</script>

<template>
  <div class="landscape" :class="`landscape-${era}`" aria-hidden="true">
    <svg viewBox="0 0 800 300" fill="none" preserveAspectRatio="xMidYMid slice">
      <circle cx="615" cy="95" r="54" fill="currentColor" opacity=".28" />
      <circle cx="615" cy="95" r="73" stroke="currentColor" opacity=".12" />
      <path d="M0 215 135 95 240 180 360 66 510 211 650 145 800 195V300H0Z" fill="currentColor" opacity=".08" />
      <path d="M0 253 150 170 300 235 470 138 640 230 800 163V300H0Z" fill="currentColor" opacity=".12" />
      <g v-if="era === 'kingdom' || era === 'exile'" fill="currentColor">
        <path d="M330 230V150H355V125H370V150H400V125H415V150H445V125H460V150H490V230Z" opacity=".35" />
        <path d="M355 230V180H465V230M340 180 410 144 480 180Z" opacity=".75" />
        <path d="M372 190V230M397 190V230M422 190V230M447 190V230" stroke="var(--surface)" stroke-width="10" />
      </g>
      <g v-else-if="era === 'patriarchs'" fill="currentColor"><path d="M300 230 405 125 510 230Z" opacity=".6"/><path d="M405 125 460 230H510Z" opacity=".35"/><path d="M380 230 405 175 430 230Z" fill="var(--surface)"/></g>
      <g v-else-if="era === 'jesus'" stroke="currentColor" stroke-width="9"><path d="M420 235V110M385 150H455"/><path d="M350 235V157M329 185H371M495 235V157M474 185H516" opacity=".35"/></g>
      <g v-else-if="era === 'church'" fill="currentColor"><path d="M318 224H500L470 248H350Z" opacity=".75"/><path d="M408 105V218H330ZM420 125V218H483Z" opacity=".55"/><path d="M300 260Q340 245 380 260T460 260T540 260" stroke="currentColor" opacity=".3"/></g>
      <g v-else-if="era === 'beginnings'" fill="currentColor"><path d="M395 240V153H405V240Z"/><circle cx="400" cy="135" r="43" opacity=".65"/><circle cx="368" cy="158" r="30" opacity=".5"/><circle cx="432" cy="157" r="30" opacity=".5"/></g>
      <g v-else fill="currentColor"><path d="M295 246 410 103 525 246Z" opacity=".6"/><path d="M410 103 440 246H525Z" opacity=".25"/><path d="m382 139 28-36 30 39-24-11-14 15Z" opacity=".75"/></g>
      <path d="M0 280Q170 230 330 264T800 253V300H0Z" fill="currentColor" opacity=".17"/>
    </svg>
  </div>
</template>

<style scoped>
.landscape { overflow: hidden; color: var(--accent-bright); background: linear-gradient(145deg, var(--surface-2), var(--surface)); }
svg { display: block; width: 100%; height: 100%; }
.landscape-beginnings { color: #62988b; }.landscape-patriarchs { color: #b78b67; }.landscape-exodus { color: #be876d; }.landscape-kingdom { color: #a58ab9; }.landscape-exile { color: #7e97ba; }.landscape-church { color: #649fa8; }
</style>
