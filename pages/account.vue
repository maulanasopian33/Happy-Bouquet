<script setup lang="ts">
useSeo({ title: 'Akun dan layanan', robots: 'noindex, nofollow' })
const links = [
  ['ph:package', 'Lacak pesanan', 'Cek status dengan nomor pesanan Anda.', '/tracking'],
  ['ph:heart', 'Favorit', 'Lihat buket yang disimpan di perangkat ini.', '/wishlist'],
  ['ph:ticket', 'Promo', 'Lihat penawaran yang berlaku.', '/promo'],
  ['ph:headset', 'Bantuan', 'Temukan jawaban atau hubungi admin.', '/faq'],
]
</script>
<template>
  <div class="wrap page flow">
    <p class="eyebrow">Akun saya</p>
    <h1 class="display">Layanan pelanggan</h1>
    <p class="text-muted">Anda bisa berbelanja dan melacak pesanan tanpa perlu masuk akun.</p>
    <div class="grid sm:grid-cols-2 gap-5 mt-4">
      <NuxtLink
        v-for="[icon, label, hint, url] in links"
        :key="url"
        :to="url"
        class="panel flow hover:border-gold"
      >
        <Icon :name="icon" class="text-3xl text-bronze" />
        <h2 class="!text-xl">{{ label }}</h2>
        <p>{{ hint }}</p>
      </NuxtLink>
    </div>
  </div>
</template>
