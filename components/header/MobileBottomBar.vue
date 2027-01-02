<script setup lang="ts">
const links = [
  ['/', 'Beranda', 'ph:house'],
  ['/products', 'Katalog', 'ph:squares-four'],
  ['/tracking', 'Lacak', 'ph:package'],
  ['/faq', 'Bantuan', 'ph:question'],
]
</script>
<template>
  <nav class="mobile sm:hidden" aria-label="Navigasi ponsel">
    <NuxtLink
      v-for="[href, title, icon] in links"
      :key="href"
      :to="href"
      :class="{
        chosen:
          $route.path === href ||
          (href === '/faq' && isHelpPage($route.path)) ||
          (href === '/tracking' && $route.path === '/lacak-pesanan') ||
          (href === '/products' && /^\/(products|category)\//.test($route.path)),
      }"
    >
      <Icon :name="icon" class="text-2xl" />{{ title }}
    </NuxtLink>
  </nav>
</template>
<style scoped>
.mobile {
  position: fixed;
  inset: auto 0 0;
  z-index: var(--hb-z-bottom-nav);
  height: var(--nav-height);
  background: white;
  border-top: 1px solid var(--hb-border);
  color: var(--hb-muted);
  padding-bottom: env(safe-area-inset-bottom);
}
.mobile a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 25%;
  height: 100%;
  flex-direction: column;
  gap: 3px;
  font-size: 0.75rem;
  font-weight: 700;
}
.chosen {
  background: var(--hb-gold-tint);
  color: var(--hb-gold-text);
  box-shadow: inset 0 2px var(--hb-gold);
}
</style>
