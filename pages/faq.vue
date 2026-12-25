<script setup lang="ts">
const { faqs } = useStoreSettings()
useSeo({
  title: 'Bantuan dan pertanyaan umum',
  get faqs() {
    return faqs.value
  },
})
</script>
<template>
  <div class="wrap page flow !gap-6">
    <h1 class="display">Bantuan &amp; pertanyaan umum</h1>
    <nav class="row" aria-label="Topik bantuan">
      <NuxtLink
        v-for="[path, title] in [
          ['/about', 'Tentang kami'],
          ['/tracking', 'Lacak pesanan'],
          ['/shipping', 'Pengiriman'],
          ['/returns', 'Pengembalian'],
          ['/contact', 'Kontak'],
        ]"
        :key="path"
        class="chip"
        :to="path"
        >{{ title }}</NuxtLink
      >
    </nav>
    <FaqList />
    <StoreInfo />
  </div>
</template>
