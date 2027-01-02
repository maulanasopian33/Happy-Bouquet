<script setup lang="ts">
const { settings } = useStoreSettings()
useSeo({ title: 'Pengembalian dan penggantian' })
</script>

<template>
  <StorePolicy title="Pengembalian dan penggantian" :content="settings.page_returns_content"
    contact="Ajukan klaim via WhatsApp"
    question="Halo, saya ingin mengajukan klaim garansi atau pengembalian pesanan.">
    <NuxtLink class="link inline-flex min-h-12 items-center gap-2 justify-self-start" to="/tracking">
      <Icon name="ph:package" /> Cek status pesanan
    </NuxtLink>
  </StorePolicy>
</template>
