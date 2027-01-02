<script setup lang="ts">
import type { PolicySection } from '~/utils/storeContent'
defineProps<{ items: PolicySection[]; openFirst?: boolean }>()
</script>

<template>
  <div class="card min-w-0 px-5 sm:px-7">
    <details v-for="(item, i) in items" :key="i" :open="openFirst && i === 0"
      class="group border-b border-line last:border-0">
      <summary class="between gap-4 py-5 font-bold">
        <span class="min-w-0">{{ item.title.trim() || 'Bagian ' + (i + 1) }}</span>
        <Icon name="ph:plus-bold" class="shrink-0 text-bronze group-open:rotate-45" aria-hidden="true" />
      </summary>
      <p class="whitespace-pre-line pt-2 pb-6 leading-7 text-muted">{{ item.content }}</p>
    </details>
  </div>
</template>

<style scoped>
details { overflow-wrap: anywhere; }
summary::-webkit-details-marker { display: none; }
</style>
