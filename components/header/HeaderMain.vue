<script setup lang="ts">
const cart = useCartStore()
const {settings}=useStoreSettings()
const storeLocation=computed(()=>{
  const profile=profileFrom(settings.value.seo_profile)
  return [profile.locality,profile.province].filter(Boolean).join(' • ')
})
const route = useRoute()
const open = ref(false)
const menuOpen = ref(false)
const query = ref('')
const links = [
  ['/', 'Beranda'],
  ['/products', 'Katalog'],
  ['/tracking', 'Lacak Pesanan'],
  ['/faq', 'Bantuan & FAQ'],
]
const active = (href: string) =>
  route.path === href ||
  (href === '/faq' && isHelpPage(route.path)) ||
  (href === '/products' && /^\/(products|category)\//.test(route.path)) ||
  (href === '/tracking' && route.path === '/lacak-pesanan')
function openSearch() {
  query.value = String(route.query.q || '')
  open.value = true
}
function search() {
  if (!query.value.trim()) return
  open.value = false
  navigateTo({ path: '/products', query: { q: query.value.trim() } })
}
watch(
  () => route.fullPath,
  () => {
    open.value = false
    menuOpen.value = false
  }
)
</script>
<template>
  <header class="site-header">
    <div class="wrap between">
      <NuxtLink class="flex items-center gap-2.5" to="/">
        <img src="/icon.png" alt="" width="44" height="44" class="w-9 lg:w-11" />
        <span class="leading-tight"
          ><strong class="block text-base sm:text-xl tracking-tight font-extrabold">HappyBouquet</strong>
          <span v-if="storeLocation" class="text-xs text-bronze font-semibold truncate block max-w-[42vw]">{{ storeLocation }}</span>
        </span>
      </NuxtLink>
      <nav aria-label="Navigasi utama" class="hidden lg:flex gap-6 xl:gap-9">
        <NuxtLink
          v-for="[href, label] in links"
          :key="href"
          :to="href"
          class="nav-item"
          :class="{ chosen: active(href) }"
          >{{ label }}</NuxtLink
        >
      </nav>
      <div class="flex items-center">
        <button class="icon-btn hidden sm:flex lg:hidden" aria-label="Menu navigasi" @click="menuOpen = true">
          <Icon name="ph:list-bold" />
        </button>
        <button
          aria-label="Cari produk"
          class="icon-btn"
          @click="openSearch"
        >
          <Icon name="ph:magnifying-glass-bold" />
        </button>
        <NuxtLink to="/wishlist" aria-label="Favorit" class="icon-btn"><Icon name="ph:heart" /></NuxtLink>
        <NuxtLink to="/account" aria-label="Akun" class="icon-btn hidden sm:flex"
          ><Icon name="ph:user"
        /></NuxtLink>
        <button class="basket relative sm:ml-2" :aria-label="'Buka keranjang, ' + cart.totalItems + ' barang'" @click="cart.showCart()">
          <Icon name="ph:shopping-bag-open" class="text-[22px]" /><span class="hidden sm:inline">Keranjang</span>
          <ClientOnly
            ><span v-if="cart.totalItems" class="count">{{ cart.totalItems }}</span></ClientOnly
          >
        </button>
      </div>
    </div>
    <StoreDialog v-if="menuOpen" title="Menu" @close="menuOpen = false">
      <nav class="flow">
        <NuxtLink
          v-for="[href, label] in links"
          :key="href"
          :to="href"
          class="nav-item"
          :class="{ chosen: active(href) }"
          @click="menuOpen = false"
          >{{ label }}</NuxtLink
        >
      </nav>
    </StoreDialog>
    <StoreDialog v-if="open" title="Cari buket dan hadiah" @close="open = false">
      <form class="flow" @submit.prevent="search">
        <input
          v-model="query"
          autofocus
          class="input"
          aria-label="Nama atau jenis buket"
          placeholder="Nama atau jenis buket"
          type="search"
        />
        <button class="btn" :disabled="!query.trim()">Cari produk</button>
      </form>
      <div class="row mt-3">
        <NuxtLink class="link" to="/products" @click="open = false">Lihat katalog</NuxtLink
        ><NuxtLink class="link" to="/account">Akun saya</NuxtLink>
      </div>
    </StoreDialog>
  </header>
</template>
<style scoped>
.site-header {
  position: sticky;
  top: 0;
  background: white;
  z-index: var(--hb-z-header);
  border-bottom: 1px solid var(--hb-border);
}
.site-header > .wrap {
  height: 80px;
}
.nav-item {
  display: flex;
  align-items: center;
  min-height: 48px;
  position: relative;
  font-size: 0.9375rem;
  font-weight: 600;
}
.nav-item:hover,
.chosen {
  color: var(--hb-gold-text);
}
.chosen:after {
  content: '';
  position: absolute;
  height: 2px;
  bottom: 0;
  inset-inline: 0;
  background: var(--hb-gold);
}
.basket {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 44px;
  min-height: 48px;
  background: var(--hb-obsidian);
  color: white;
  padding: 0 16px;
  font-size: 0.875rem;
  font-weight: 700;
  border-radius: 12px;
}
.basket:hover {
  background: var(--hb-obsidian-elevated);
}
.count {
  background: var(--hb-gold-light);
  color: var(--hb-ink);
  font-size: 0.75rem;
  border-radius: 20px;
  padding: 0 6px;
}
@media (max-width: 639px) {
  .site-header > .wrap {
    height: 68px;
    gap: 0;
  }
  .basket {
    padding: 0;
    color: var(--hb-ink);
    background: transparent;
  }
  .basket:hover {
    background: var(--hb-gold-tint);
  }
  .count {
    position: absolute;
    right: -2px;
    top: 0;
  }
}
@media (max-width: 350px) {
  .site-header img {
    display: none;
  }
}
</style>
