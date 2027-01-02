<script setup lang="ts">
definePageMeta({ layout: false })
const { settings } = useStoreSettings()
const api = useRuntimeConfig().public.apiUrl
const { data } = await useFetch<{ data: import('~/utils/orderChannels').OrderChannel[] }>(api + '/channels', {
  query: { active: true }, key: 'order-channels', retry: 0,
})
const channels = computed(() => Array.isArray(data.value?.data) ? data.value.data : [])
const destinations = computed(() => orderLinks(channels.value, settings.value).map(item => item.href))
useSeo({ title: 'Tautan HappyBouquet' })
const socials = computed(() =>
  [
    ['Instagram', settings.value.instagram_url],
    ['TikTok', settings.value.tiktok_url],
    ['Shopee', settings.value.shopee_url],
    ['TikTok Shop', settings.value.tiktok_shop_url],
  ].filter(([, url]) => externalUrl(url) && !destinations.value.includes(url))
)
</script>
<template>
  <main class="wrap page !max-w-lg flow text-center">
    <NuxtLink to="/" class="justify-self-center"><img src="/icon.png" width="72" alt="Beranda" /></NuxtLink>
    <h1 class="display">HappyBouquet</h1>
    <p>Leuwiliang • Bogor</p>
    <NuxtLink class="btn" to="/products">Belanja buket pilihan</NuxtLink>
    <NuxtLink class="btn btn-outline" to="/tracking">Lacak pesanan saya</NuxtLink>
    <OrderLinks :channels="channels" />
    <NuxtLink class="btn btn-outline" to="/about">Tentang kami</NuxtLink>
    <NuxtLink class="btn btn-outline" to="/contact">Lokasi galeri kami</NuxtLink>
    <div class="row justify-center">
      <a v-for="[name, url] in socials" :key="name" :href="url" class="link" target="_blank" rel="noopener">{{
        name
      }}</a>
    </div>
  </main>
</template>
