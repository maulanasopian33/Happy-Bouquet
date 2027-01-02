<script setup lang="ts">
const { settings, waHref } = useStoreSettings()
const categories = ['Buket Bunga', 'Buket Uang', 'Buket Snack', 'Hampers', 'Buket Bulan']
const services = [
  ['Bespoke Floral Consultation', '/contact'],
  ['Lacak Status Pengiriman', '/tracking'],
  ['Pertanyaan Umum (FAQ)', '/faq'],
  ['Pengiriman', '/shipping'],
  ['Pengembalian dan Penggantian', '/returns'],
  ['Ketentuan Layanan', '/terms'],
  ['Kebijakan Privasi & Syarat', '/privacy'],
  ['Pengiriman Korporasi', '/contact'],
]
const email = ref('')
const socials = computed(() =>
  [
    ['Instagram', settings.value.instagram_url, 'ph:instagram-logo'],
    ['TikTok', settings.value.tiktok_url, 'ph:tiktok-logo'],
    ['WhatsApp', waHref(), 'ph:whatsapp-logo'],
  ].filter(([, url]) => /^https?:\/\//.test(url))
)
function subscribe() {
  window.open(
    waHref('Halo HappyBouquet, saya ingin berlangganan Warta Botani melalui ' + email.value.trim()),
    '_blank',
    'noopener'
  )
}
</script>
<template>
  <footer>
    <div class="wrap">
      <div class="columns">
        <section>
          <NuxtLink to="/" class="flex items-center gap-2 text-xl font-extrabold text-white mb-4"
            ><img width="44" height="44" alt="" src="/icon.png" />HappyBouquet</NuxtLink
          >
          <p>
            Kurasi mahakarya bunga segar dan hampers premium bertaraf editorial. Setiap helai dirangkai penuh
            kehangatan untuk merayakan cinta, pencapaian, dan momen berharga Anda.
          </p>
          <p class="mt-4">
            <strong class="text-gold">Boutique &amp; Showroom:</strong><br />{{ settings.address }}<br />{{
              settings.hours
            }}
          </p>
          <div class="row mt-4">
            <a
              v-for="[label, url, icon] in socials"
              :key="label"
              :href="url"
              target="_blank"
              rel="noopener"
              class="icon-btn border border-white/20 hover:text-ink"
              :aria-label="label"
              ><Icon :name="icon"
            /></a>
          </div>
        </section>
        <section>
          <h2>Kategori Pilihan</h2>
          <NuxtLink
            v-for="category in categories"
            :key="category"
            class="footer-link"
            :to="{ path: '/products', query: { cat: category } }"
            >{{ category }}</NuxtLink
          >
        </section>
        <section>
          <h2>Layanan &amp; Bantuan</h2>
          <NuxtLink v-for="[title, url] in services" :key="title" :to="url" class="footer-link">{{
            title
          }}</NuxtLink>
        </section>
        <section>
          <h2>Warta Botani</h2>
          <p>Dapatkan inspirasi rangkaian seasonal dan penawaran eksklusif setiap bulannya.</p>
          <form class="flow !gap-3 mt-4" @submit.prevent="subscribe">
            <input
              v-model="email"
              required
              type="email"
              autocomplete="email"
              class="input"
              placeholder="Alamat email Anda"
              aria-label="Alamat email untuk Warta Botani"
            />
            <button class="btn btn-gold">Berlangganan</button>
            <small>Kirim permintaan ke admin melalui WhatsApp.</small>
          </form>
        </section>
      </div>
      <div class="row justify-between border-y border-white/20 py-5">
        <div class="flex items-center gap-2">
          <Icon name="ph:shield-check" class="text-gold text-2xl shrink-0" />Garansi 100% Bunga Segar &amp;
          Penggantian Gratis jika Rusak Saat Pengantaran
        </div>
        <div class="row">
          <strong
            v-for="bank in ['BCA', 'Mandiri', 'QRIS']"
            :key="bank"
            class="border border-white/30 rounded-md px-3 py-1 text-white"
            >{{ bank }}</strong
          >
        </div>
      </div>
      <p class="text-center text-xs pt-6 pb-9 px-12">
        © 2026 Happy Bouquet Indonesia. Hak cipta dilindungi undang-undang.
      </p>
    </div>
  </footer>
</template>
<style scoped>
footer {
  background: var(--hb-obsidian);
  color: #e5dfd3;
  font-size: 0.875rem;
}
.columns {
  display: grid;
  gap: 32px;
  padding-block: 48px;
}
h2 {
  font-size: 1.0625rem;
  color: var(--hb-gold-light);
  margin-bottom: 14px;
}
.footer-link {
  display: flex;
  align-items: center;
  min-height: 44px;
}
.footer-link:hover {
  color: var(--hb-gold-light);
  text-decoration: underline;
}
@media (min-width: 640px) {
  .columns {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 1024px) {
  .columns {
    grid-template-columns: 1.4fr 0.8fr 1.1fr 1.1fr;
    gap: 4%;
  }
}
</style>
