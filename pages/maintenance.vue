<script setup lang="ts">
definePageMeta({ layout: false })
const { waHref } = useStoreSettings()
useSeo({ title: 'Pembaruan situs', robots: 'noindex, nofollow' })
</script>
<template>
  <main class="wrap min-h-screen grid place-items-center">
    <div class="empty">
      <img src="/icon.png" width="72" alt="HappyBouquet" />
      <h1 class="display">Kami sedang memperbarui toko</h1>
      <p>Silakan kembali lagi nanti. Untuk memesan buket, hubungi admin kami.</p>
      <a class="btn btn-wa" :href="waHref()">Hubungi lewat WhatsApp</a>
    </div>
  </main>
</template>
