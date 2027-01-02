<script setup lang="ts">
import type { Product } from '~/composables/useProducts'
const props=defineProps<{ product: Product }>()
const choices = computed(() => {
  const { sizes, wrappings, addons } = optionsFor(props.product)
  return [sizes.length && sizes.length + ' varian', wrappings.length && wrappings.length + ' warna',
    addons.length && addons.length + ' pelengkap'].filter(Boolean).join(' · ')
})
const cover=computed(()=>selectedSize(props.product)?.image||props.product.image)
const wishlist = useWishlistStore()
const { notify } = useNotice()
function toggle(product: Product) {
  wishlist.toggleItem(product)
  notify(wishlist.isWishlisted(product.id) ? 'Disimpan ke favorit.' : 'Dihapus dari favorit.')
}
</script>
<template>
  <article class="card product-tile">
    <NuxtLink :to="'/products/' + product.slug" class="block">
      <div class="relative">
        <ProductPhoto :src="cover" :alt="product.imageAlts?.[cover]||product.name" />
        <span v-if="!product.stock || product.type === 'preorder'" class="badge absolute bottom-3 left-3">
          {{ !product.stock ? 'Stok habis' : 'Pre-order' }}
        </span>
      </div>
      <div class="p-3 sm:p-4">
        <div class="text-xs text-bronze font-bold mb-1">{{ product.category || 'Koleksi' }}</div>
        <h3 class="text-[15px] md:text-lg line-clamp-2 min-h-[2.7em] !leading-[1.35]">{{ product.name }}</h3>
        <div class="between mt-2 flex-wrap">
          <span class="price text-base sm:text-lg">{{ money(initialPrice(product)) }}</span>
          <span v-if="product.rating" class="text-xs font-bold"
            ><Icon name="ph:star-fill" class="text-gold" /> {{ product.rating }} ({{ product.reviewCount }})</span
          >
        </div>
        <p v-if="choices" class="mt-2 text-xs font-semibold text-bronze">{{ choices }}</p>
        <del v-if="product.originalPrice" class="text-subtle text-sm">{{ money(product.originalPrice) }}</del>
      </div>
    </NuxtLink>
    <ClientOnly>
      <button
        class="icon-btn absolute right-2 top-2 bg-white shadow-sm text-bronze"
        :aria-label="'Favorit ' + product.name"
        :aria-pressed="wishlist.isWishlisted(product.id)"
        @click="toggle(product)"
      >
        <Icon :name="wishlist.isWishlisted(product.id) ? 'ph:heart-fill' : 'ph:heart'" />
      </button>
    </ClientOnly>
  </article>
</template>
<style scoped>
.product-tile {
  position: relative;
  overflow: hidden;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}
.product-tile:hover {
  transform: translateY(-2px);
  box-shadow: var(--hb-shadow-luxe);
}
.product-tile:focus-within {
  outline: 3px solid var(--hb-gold);
}
</style>
