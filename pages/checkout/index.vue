<script setup lang="ts">
useSeo({ title: 'Checkout', robots: 'noindex, nofollow' })
</script>
<template>
  <div class="wrap page">
    <ClientOnly>
      <CheckoutForm />
      <template #fallback><div class="skeleton h-80" aria-label="Memuat keranjang" /></template>
    </ClientOnly>
  </div>
</template>
