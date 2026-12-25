<script setup lang="ts">
const { faqs } = useStoreSettings()
defineProps<{ limit?: number }>()
</script>
<template>
  <div class="card px-5 sm:px-7">
    <details v-for="faq in faqs.slice(0, limit)" :key="faq.q" class="group border-b border-line last:border-0">
      <summary class="between py-5 font-bold">
        {{ faq.q }}<Icon name="ph:plus-bold" class="shrink-0 text-bronze group-open:rotate-45" />
      </summary>
      <p class="pb-6 text-muted">{{ faq.a }}</p>
    </details>
  </div>
</template>
