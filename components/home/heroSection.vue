<script setup lang="ts">
const apiUrl = useRuntimeConfig().public.apiUrl
const { data } = useFetch<{ data: { imageUrl: string; title: string; order: number; link: string }[] }>(
  apiUrl + '/banners'
)
const { waHref } = useStoreSettings()
const { trackChannelOutbound } = useAnalytics()
const banner = ref<{ imageUrl: string; title: string; link: string }>()
// Gunakan foto lokal saat SSR. Ganti hanya sesudah foto dari API berhasil dimuat.
onMounted(async () => {
  const candidates = (data.value?.data || []).filter((b) => b.imageUrl).sort((a, b) => a.order - b.order)
  for (const item of candidates) {
    const image = new Image()
    image.src = resolveImageUrl(item.imageUrl, apiUrl)
    try {
      await image.decode()
      banner.value = item
      break
    } catch {
      continue
    }
  }
})
const destination = computed(() => (/^\/(?!\/)/.test(banner.value?.link || '') ? banner.value!.link : '/products'))
</script>
<template>
  <section class="hero">
    <div class="relative z-10">
      <div class="hero-label"><Icon name="ph:flower-lotus" class="text-xl" /> HappyBouquet • Leuwiliang</div>
      <h1 class="display mt-4 mb-5">Hadiah istimewa untuk <em>setiap momen</em> berharga</h1>
      <p class="max-w-[47ch]">
        Dari buket bunga dan uang hingga hampers, pilih hadiah untuk wisuda, ulang tahun, atau orang tersayang.
      </p>
      <div class="row mt-7">
        <NuxtLink to="/products" class="btn btn-gold">Lihat koleksi <Icon name="ph:arrow-right-bold" /></NuxtLink>
        <a
          class="btn chat"
          :href="waHref('Halo HappyBouquet, saya ingin memesan buket.')"
          target="_blank"
          rel="noopener"
          @click="trackChannelOutbound('WhatsApp')"
        >
          <Icon name="ph:whatsapp-logo" />Pesan via WA
        </a>
      </div>
    </div>
    <div class="visual">
      <span class="ornament" aria-hidden="true"></span>
      <NuxtLink :to="destination" class="relative block">
        <img
          :src="banner ? resolveImageUrl(banner.imageUrl, apiUrl) : '/buket-pilihan.png'"
          :alt="banner?.title || 'Koleksi buket warna pastel dengan pita satin'"
          width="360"
          height="450"
          fetchpriority="high"
          @error="banner = undefined"
        />
      </NuxtLink>
    </div>
  </section>
</template>
<style scoped>
.hero {
  background: linear-gradient(125deg, #181818, #26241f 62%, #332a14);
  color: var(--hb-ivory);
  border-radius: 24px;
  padding: 32px clamp(24px, 5vw, 72px);
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 32px;
  align-items: center;
  position: relative;
  overflow: hidden;
  border: 1px solid rgb(212 175 55 / 30%);
}
.hero p {
  color: var(--hb-border);
  line-height: 1.7;
}
.hero-label {
  display: flex;
  gap: 8px;
  align-items: center;
  color: var(--hb-gold-light);
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.13em;
  font-weight: 700;
}
em {
  color: var(--hb-gold-light);
  font-weight: 600;
}
.chat {
  background: transparent;
  border-color: rgb(246 226 145 / 55%);
}
.chat:hover {
  background: var(--hb-obsidian);
}
.visual {
  position: relative;
  margin: auto;
  width: min(100%, 326px);
}
.visual img {
  width: 100%;
  aspect-ratio: 4/5;
  object-fit: cover;
  border-radius: 48% 48% 18px 18px;
  outline: 1px solid var(--hb-gold);
  outline-offset: 7px;
}
.ornament,
.ornament::before,
.ornament::after {
  position: absolute;
  inset: -28% -40%;
  content: '';
  border-radius: 50%;
  border: 1px solid rgb(212 175 55 / 24%);
  transform: rotate(-35deg);
}
.ornament::before {
  inset: 6%;
  transform: rotate(50deg);
}
.ornament::after {
  inset: -7%;
  transform: rotate(75deg);
}
@media (max-width: 820px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 36px;
    text-align: center;
  }
  .hero-label,
  .row {
    justify-content: center;
  }
  p,
  h1 {
    margin-inline: auto;
  }
  .visual {
    width: min(70%, 240px);
  }
  .hero {
    padding-inline: 18px;
  }
  .btn {
    font-size: 0.875rem;
    padding-inline: 12px;
  }
  .ornament {
    inset: -10% -40%;
  }
}
@media (max-width: 378px) {
  .row {
    gap: 8px;
  }
  .btn {
    padding-inline: 8px;
  }
}
</style>
