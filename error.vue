<script setup lang="ts">
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
useHead({
  title: 'Halaman tidak tersedia • HappyBouquet',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})
</script>
<template>
  <main class="wrap min-h-screen grid place-items-center">
    <div class="empty">
      <img alt="HappyBouquet" src="/icon.png" width="72" />
      <span class="eyebrow">Kode {{ error.statusCode }}</span>
      <h1 class="display">
        {{ error.statusCode === 404 ? 'Halaman tidak ditemukan' : 'Halaman belum dapat dimuat' }}
      </h1>
      <p>
        {{
          error.statusCode === 404
            ? 'Periksa tautan atau cari buket pilihan Anda di katalog.'
            : 'Silakan coba lagi beberapa saat lagi.'
        }}
      </p>
      <div class="row justify-center">
        <button class="btn" @click="clearError({ redirect: '/products' })">Lihat katalog</button>
        <button class="btn btn-outline" @click="clearError({ redirect: '/' })">Ke beranda</button>
      </div>
    </div>
  </main>
</template>
