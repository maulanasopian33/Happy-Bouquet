<script setup lang="ts">
const { data: products, status, error, refresh } = useCatalog()
const { data: categories } = useCategories()
const { waHref, faqs } = useStoreSettings()
const available = computed(() => (products.value || []).filter((p) => p.stock > 0))
const categoryCards = computed(() =>
  (categories.value?.data || []).map((c) => ({
    ...c,
    product: available.value.find((p) => p.categoryId === c.id || p.category === c.name),
  }))
)
const benefits = [
  ['ph:camera', 'Foto asli via WA', 'Cek hasil sebelum dikirim'],
  ['ph:calendar-check', 'Jadwal fleksibel', 'Pilih tanggal dan waktu'],
  ['ph:envelope-simple', 'Gratis kartu ucapan', 'Lengkap dengan segel emas'],
  ['ph:shield-check', 'Garansi ganti baru', 'Jika rusak saat diantar'],
]
useSeo({
  get faqs() {
    return faqs.value.slice(0, 4)
  },
})
</script>
<template>
  <div class="wrap pt-4 sm:pt-7 pb-16">
    <HeroSection />
    <ul class="benefits">
      <li v-for="[icon, title, description] in benefits" :key="title">
        <Icon :name="icon" class="text-bronze text-3xl shrink-0" />
        <div>
          <strong class="block">{{ title }}</strong
          ><span class="text-sm text-muted">{{ description }}</span>
        </div>
      </li>
    </ul>
    <section v-if="categoryCards.length" class="section-space">
      <div class="between mb-5">
        <h2>Pilih kategori buket</h2>
        <NuxtLink class="link shrink-0" to="/products">Lihat semua <Icon name="ph:arrow-right-bold" /></NuxtLink>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-5">
        <NuxtLink
          v-for="item in categoryCards"
          :key="item.id"
          class="category card"
          :to="
            item.product
              ? { path: '/products', query: { cat: item.name } }
              : waHref('Halo HappyBouquet, apakah saya bisa memesan ' + item.name + ' kustom?')
          "
          :target="item.product ? undefined : '_blank'"
        >
          <ProductPhoto
            v-if="item.product"
            :src="item.product.image"
            :alt="item.name"
            class="w-14 rounded-xl shrink-0"
          />
          <div v-else class="w-14 aspect-[4/5] bg-linen text-bronze rounded-xl grid place-items-center shrink-0">
            <Icon name="ph:gift" class="text-3xl" />
          </div>
          <div>
            <strong class="block">{{ item.name }}</strong
            ><small class="text-bronze">{{ item.product ? 'Lihat koleksi' : 'Tanya via WA' }} ↗</small>
          </div>
        </NuxtLink>
      </div>
    </section>
    <section class="section-space">
      <div class="between mb-6">
        <h2>Buket pilihan</h2>
        <NuxtLink to="/products" class="link shrink-0">Ke katalog <Icon name="ph:arrow-right-bold" /></NuxtLink>
      </div>
      <ProductGrid
        :products="(products || []).slice(0, 8)"
        :pending="status === 'pending'"
        :failed="!!error"
        @retry="refresh()"
      >
        <a class="btn btn-wa" :href="waHref('Saya ingin memesan buket kustom.')">Tanya admin</a>
      </ProductGrid>
    </section>
    <section class="section-space panel !bg-linen row justify-between">
      <div>
        <h2>Punya ide buket sendiri?</h2>
        <p class="mt-2 text-muted">Ceritakan warna, isi, dan anggaran yang Anda inginkan.</p>
      </div>
      <a class="btn btn-wa" :href="waHref('Halo, saya ingin membuat buket kustom.')" target="_blank" rel="noopener"
        ><Icon name="ph:whatsapp-logo" />Pesan kustom</a
      >
    </section>
    <section class="section-space grid lg:grid-cols-[1fr_2fr] gap-6">
      <div>
        <h2>Pertanyaan umum</h2>
        <NuxtLink class="link" to="/faq">Lihat semua jawaban <Icon name="ph:arrow-right-bold" /></NuxtLink>
      </div>
      <FaqList :limit="4" />
    </section>
  </div>
</template>
<style scoped>
.benefits {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 22px;
  padding-block: 32px;
  border-bottom: 1px solid var(--hb-border);
}
.benefits li {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 0 10px;
}
.benefits li + li {
  border-left: 1px solid var(--hb-border);
}
.category {
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 0.9375rem;
}
.category:hover {
  border-color: var(--hb-gold);
  box-shadow: var(--hb-shadow-soft);
}
@media (max-width: 1100px) {
  .benefits {
    grid-template-columns: repeat(2, 1fr);
  }
  .benefits li {
    justify-content: start;
  }
  .benefits li:nth-child(3) {
    border: 0;
  }
}
@media (max-width: 639px) {
  .benefits {
    padding-block: 24px;
  }
  .benefits li {
    align-items: start;
    padding: 0 6px;
    gap: 8px;
    font-size: 0.875rem;
    flex-direction: column;
  }
  .benefits li + li {
    border: 0;
  }
  .benefits li span:not(.iconify) {
    font-size: 0.8125rem;
  }
  .category {
    flex-direction: column;
    align-items: start;
    gap: 8px;
  }
}
</style>
