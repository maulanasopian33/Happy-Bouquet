<script setup lang="ts">
import type { Product } from '~/composables/useProducts'
defineProps<{ products: Product[]; pending?: boolean; failed?: boolean }>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <div v-if="pending" class="product-grid" aria-label="Sedang memuat produk" aria-busy="true">
    <div v-for="n in 4" :key="n" class="skeleton aspect-[3/5]" />
  </div>
  <div v-else-if="failed" class="empty card" role="alert">
    <p>Koleksi belum dapat dimuat. Periksa koneksi Anda.</p>
    <button class="btn" @click="$emit('retry')">Coba lagi</button>
  </div>
  <div v-else-if="products.length" class="product-grid">
    <ProductCard v-for="product in products" :key="product.id" :product="product" />
  </div>
  <div v-else class="empty card" role="status">
    <h2>Buket yang dicari belum ditemukan</h2>
    <slot />
  </div>
</template>
