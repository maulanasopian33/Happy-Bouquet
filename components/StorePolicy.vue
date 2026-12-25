<script setup lang="ts">
const props = defineProps<{ title: string; content?: string; sections?: { title: string; content: string }[] }>()
const blocks = computed(() => {
  const value = safeJsonParse(props.content)
  if (Array.isArray(value) && value.length) return value.filter((v) => v?.content)
  if (typeof value === 'string' && value.trim()) return [{ title: '', content: value }]
  return props.sections || []
})
</script>
<template>
  <div class="wrap !max-w-4xl page flow !gap-6">
    <h1 class="display">{{ title }}</h1>
    <section v-for="(block, i) in blocks" :key="i" class="panel flow">
      <h2 v-if="block.title" class="!text-xl">{{ block.title }}</h2>
      <p class="whitespace-pre-line text-muted">{{ block.content }}</p>
    </section>
    <slot />
    <nav class="row border-t border-line" aria-label="Informasi lainnya">
      <NuxtLink
        v-for="[url, label] in [
          ['/privacy', 'Privasi'],
          ['/terms', 'Syarat layanan'],
          ['/shipping', 'Pengiriman'],
          ['/returns', 'Pengembalian'],
          ['/contact', 'Hubungi kami'],
        ]"
        :key="url"
        class="link"
        :to="url"
        >{{ label }}</NuxtLink
      >
    </nav>
  </div>
</template>
