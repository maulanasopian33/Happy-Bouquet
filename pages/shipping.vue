<script setup lang="ts">
const { shippingOptions, settings } = useStoreSettings()
const area = computed(() => profileFrom(settings.value.seo_profile).areas)
const rules = computed(() => profileFrom(settings.value.delivery_rules))
const holidays = computed(() => (rules.value.holidays || []).map((date: string) =>
  new Date(date).toLocaleDateString('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' })
))
useSeo({ title: 'Layanan pengiriman' })
</script>
<template>
  <StorePolicy title="Pengiriman" :content="settings.page_shipping_content"
    contact="Tanya ongkir" question="Halo, saya ingin mengecek area dan biaya pengiriman.">
    <section v-if="area?.length || rules.cutoff || rules.holidays?.length" class="notice flow">
      <h2 class="!text-xl text-ink">Area dan jadwal</h2>
      <p v-if="area?.length">Kami melayani {{ area.join(', ') }}.</p>
      <p v-if="rules.cutoff">Pesanan setelah pukul {{ rules.cutoff }} WIB memerlukan satu hari tambahan.</p>
      <p v-if="holidays.length">Toko libur pada {{ holidays.join(', ') }}.</p>
    </section>
    <section v-if="shippingOptions.length" class="flow">
      <h2>Pilihan pengiriman</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <article v-for="option in shippingOptions" :key="option.id" class="panel flow">
          <div class="flex items-start gap-3">
            <Icon :name="option.pickup ? 'ph:storefront' : 'ph:truck'" class="shrink-0 text-2xl text-bronze" />
            <h3 class="!text-lg">{{ option.name }}</h3>
          </div>
          <p v-if="option.pickup || option.zone">{{ option.pickup ? 'Ambil di toko' : option.zone }}</p>
          <p v-if="option.description || option.eta" class="text-muted">{{ option.description || option.eta }}</p>
          <strong class="price">{{ money(option.cost) }}</strong>
        </article>
      </div>
    </section>
    <NuxtLink class="link inline-flex min-h-12 items-center gap-2 justify-self-start" to="/products">
      Lihat produk dan waktu persiapan <Icon name="ph:arrow-right" />
    </NuxtLink>
  </StorePolicy>
</template>
