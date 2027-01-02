<script setup lang="ts">
const { faqs } = useStoreSettings()
const props = defineProps<{ limit?: number }>()
const items = computed(() => faqs.value.slice(0, props.limit).map(({ q, a }) => ({ title: q, content: a })))
</script>

<template>
  <HelpSections v-if="items.length" :items="items" />
  <p v-else class="text-muted" role="status">Belum ada pertanyaan umum saat ini.</p>
</template>
