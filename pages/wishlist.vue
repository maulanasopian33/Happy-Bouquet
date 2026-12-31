<script setup lang="ts">
const wishlist = useWishlistStore()
const { data, error, status, refresh } = useCatalog(() => wishlist.items.map(i=>i.id))
const products = computed(() => (data.value || []).filter((p) => wishlist.isWishlisted(p.id)))
useSeo({ title: 'Buket favorit', robots: 'noindex, follow' })
</script>
<template>
  <div class="wrap page flow">
    <h1 class="display">Buket favorit</h1>
    <p class="text-muted">Pilihan Anda disimpan di perangkat ini.</p>
    <ClientOnly>
      <ProductGrid :products="products" :pending="status === 'pending'" :failed="!!error" @retry="refresh()">
        <p>Tekan ikon hati pada produk untuk menyimpannya di sini.</p>
        <NuxtLink class="btn" to="/products">Lihat koleksi</NuxtLink>
      </ProductGrid>
    </ClientOnly>
  </div>
</template>
