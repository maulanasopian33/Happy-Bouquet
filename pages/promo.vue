<script setup lang="ts">
const { promos, error, status, refresh, copyCode } = usePromos()
useSeo({ title: 'Promo HappyBouquet' })
</script>
<template>
  <div class="wrap page flow">
    <h1 class="display">Promo yang berlaku</h1>
    <div v-if="status === 'pending'" class="skeleton h-40" />
    <div v-else-if="error" class="panel">
      Promo belum dapat dimuat. <button class="link" @click="refresh()">Coba lagi</button>
    </div>
    <div v-else-if="!promos.length" class="empty card">
      <p>Belum ada promo aktif saat ini.</p>
      <NuxtLink to="/products" class="btn">Lihat koleksi</NuxtLink>
    </div>
    <div v-else class="grid md:grid-cols-2 gap-4">
      <article v-for="p in promos" :key="p.id" class="panel flow">
        <h2>{{ p.name }}</h2>
        <p v-if="Number(p.minOrderAmount) > 0">Minimum pembelian {{ money(Number(p.minOrderAmount)) }}</p>
        <p>Berlaku hingga {{ new Date(p.endDate).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) }} WIB</p>
        <p>Sampaikan kode ini ke admin saat konfirmasi pesanan.</p>
        <button class="btn" @click="copyCode(p.code)"><Icon name="ph:copy" />Salin {{ p.code }}</button>
      </article>
    </div>
  </div>
</template>
