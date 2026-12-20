<!-- layouts/default.vue -->
<template>
  <div class="min-h-screen flex flex-col bg-(--bg-main) transition-colors duration-300">

    <HeaderMain />

    <main class="grow pb-16 md:pb-0">
      <slot />
    </main>

    <FooterMain />

    <!-- Cart Modal -->
    <CartModal />

    <!-- Product Variant Modal -->
    <ProductVariantModal />

    <!-- Mobile Bottom Navigation Bar -->
    <MobileBottomBar
      @open-cart="openCart"
      @open-search="openSearch"
    />

    <ClientOnly>
      <Teleport to="body">
        <Transition
          enter-active-class="transition-opacity duration-200"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-opacity duration-150"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="isMobileSearchOpen"
            class="fixed inset-0 z-[120] bg-[var(--noir-canvas)]/98 backdrop-blur-xl md:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-search-title"
            @keydown.esc="closeSearch"
          >
            <div class="px-4 pt-4 pb-3 border-b border-[var(--noir-line)]">
              <div class="flex items-center justify-between mb-4">
                <h2 id="mobile-search-title" class="text-lg font-bold text-[var(--noir-champagne)]">Cari Produk</h2>
                <button
                  type="button"
                  class="w-11 h-11 rounded-xl bg-[var(--noir-raised)] text-[var(--noir-champagne-dim)] flex items-center justify-center"
                  aria-label="Tutup pencarian"
                  @click="closeSearch"
                >
                  <Icon name="ph:x-bold" class="w-5 h-5" />
                </button>
              </div>

              <form class="relative" @submit.prevent="submitSearch">
                <Icon name="ph:magnifying-glass-bold" class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--noir-gold)]" />
                <input
                  ref="mobileSearchInput"
                  v-model="mobileSearchQuery"
                  type="search"
                  inputmode="search"
                  autocomplete="off"
                  placeholder="Cari nama, bunga, atau warna..."
                  class="w-full min-h-12 pl-12 pr-12 rounded-xl bg-[var(--noir-raised)] border border-[var(--noir-line)] text-base text-[var(--noir-champagne)] placeholder:text-[var(--noir-champagne-dim)] outline-none focus:border-[var(--noir-gold)] focus:ring-2 focus:ring-[var(--noir-gold)]/20"
                />
                <button
                  v-if="mobileSearchQuery"
                  type="button"
                  class="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 text-[var(--noir-champagne-dim)]"
                  aria-label="Hapus pencarian"
                  @click="mobileSearchQuery = ''"
                >
                  <Icon name="ph:x-circle-fill" class="w-5 h-5" />
                </button>
              </form>
            </div>

            <div class="px-4 py-5 space-y-5">
              <button
                type="submit"
                class="btn-gold w-full min-h-12 text-base"
                :disabled="!mobileSearchQuery.trim()"
                @click="submitSearch"
              >
                Cari Sekarang
              </button>

              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-[var(--noir-champagne-dim)] mb-3">Pencarian populer</p>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="suggestion in popularSearches"
                    :key="suggestion"
                    type="button"
                    class="px-4 py-3 rounded-full border border-[var(--noir-line)] text-sm text-[var(--noir-champagne)] hover:border-[var(--noir-gold)]"
                    @click="submitSearch(suggestion)"
                  >
                    {{ suggestion }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<script setup>
import HeaderMain from '~/components/header/HeaderMain.vue'
import FooterMain from '~/components/footer/FooterMain.vue'
import CartModal from '~/components/cart/CartModal.vue'
import ProductVariantModal from '~/components/product/ProductVariantModal.vue'
import MobileBottomBar from '~/components/header/MobileBottomBar.vue'

const cartStore = useCartStore()
const openCart = () => cartStore.showCart(true)
const isMobileSearchOpen = ref(false)
const mobileSearchQuery = ref('')
const mobileSearchInput = ref(null)
const popularSearches = ['Mawar', 'Buket Ulang Tahun', 'Bunga Pernikahan', 'Bunga Graduation']

const openSearch = async () => {
  isMobileSearchOpen.value = true
  await nextTick()
  mobileSearchInput.value?.focus()
  document.body.style.overflow = 'hidden'
}

const closeSearch = () => {
  isMobileSearchOpen.value = false
  document.body.style.overflow = ''
}

const submitSearch = (query) => {
  const finalQuery = typeof query === 'string' ? query : mobileSearchQuery.value.trim()
  if (!finalQuery) return
  closeSearch()
  navigateTo(`/products?q=${encodeURIComponent(finalQuery)}`)
}

onUnmounted(() => {
  document.body.style.overflow = ''
})
</script>
