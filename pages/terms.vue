<script setup lang="ts">
const { settings } = useStoreSettings()
useSeo({ title: 'Ketentuan layanan' })
</script>

<template>
  <StorePolicy title="Ketentuan layanan" :content="settings.page_terms_content"
    question="Halo, saya ingin bertanya tentang ketentuan layanan." />
</template>
