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
  <HelpPage title="Pertanyaan umum">
    <FaqList />
    <nav class="row" aria-label="Tautan praktis">
      <NuxtLink class="chip" to="/tracking"><Icon name="ph:package" />Lacak pesanan</NuxtLink>
      <NuxtLink class="chip" to="/about">Tentang kami</NuxtLink>
    </nav>
    <StoreInfo />
  </HelpPage>
</template>
