<script setup lang="ts">
const route = useRoute()
const cart = useCartStore()
const { waHref } = useStoreSettings()
const { trackChannelOutbound } = useAnalytics()
watch(() => route.fullPath, () => cart.showCart(false))
</script>
<template>
  <div class="min-h-screen flex flex-col pb-[var(--nav-height)]">
    <a class="sr-only focus:not-sr-only btn" href="#utama">Lewati ke isi halaman</a>
    <TickerBanner />
    <HeaderMain />
    <main id="utama" class="grow"><slot /><StoreNotice /></main>
    <FooterMain />
    <MobileBottomBar v-if="route.path !== '/checkout'" />
    <a v-if="!isHelpPage(route.path) && !route.path.startsWith('/products/') && route.path !== '/checkout'"
       :href="waHref('Halo HappyBouquet, saya ingin berkonsultasi tentang buket.')" target="_blank" rel="noopener"
       aria-label="Konsultasi melalui WhatsApp" class="floating-wa btn btn-wa" @click="trackChannelOutbound('WhatsApp')">
      <Icon name="ph:whatsapp-logo" class="!text-[29px]"/>
    </a>
    <ClientOnly><CartModal v-if="cart.isOpen" /></ClientOnly>
  </div>
</template>
<style scoped>
.floating-wa { position:fixed; z-index:var(--hb-z-wa-float); right:clamp(12px,2vw,32px); bottom:calc(var(--nav-height) + 18px); width:54px; height:54px; border-radius:50%; padding:0; box-shadow:var(--hb-shadow-luxe); border:2px solid white }
</style>
