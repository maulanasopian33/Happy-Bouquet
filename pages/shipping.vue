<script setup lang="ts">
const { shippingOptions, settings, waHref } = useStoreSettings()
const area = computed(() => profileFrom(settings.value.seo_profile).areas)
const rules = computed(() => profileFrom(settings.value.delivery_rules))
useSeo({ title: 'Layanan pengiriman' })
</script>
<template>
  <StorePolicy title="Layanan pengiriman" :content="settings.page_shipping_content">
    <p>
      Jadwalkan pengiriman mulai besok. Untuk pesanan pre-order, ikuti waktu persiapan terlama dalam keranjang
      Anda.
    </p>
    <p v-if="area?.length">Area layanan {{ area.join(', ') }}</p>
    <p v-if="rules.cutoff">Pesanan setelah pukul {{ rules.cutoff }} WIB memerlukan satu hari tambahan.</p>
    <p v-if="rules.holidays?.length">Toko libur pada {{ rules.holidays.join(', ') }}.</p>
    <p>Untuk hadiah, isi nama dan nomor penerima di checkout. Bila penerima berhalangan, hubungi admin untuk menyepakati pengantaran kembali dan biayanya.</p>
    <NuxtLink class="link" to="/products">Lihat produk dan waktu persiapan</NuxtLink>
    <div class="grid sm:grid-cols-2 gap-4">
      <article v-for="option in shippingOptions" :key="option.id" class="panel flow">
        <Icon name="ph:truck" class="text-3xl text-bronze" />
        <h2 class="!text-xl">{{ option.name }} {{ option.pickup ? "· Ambil di toko" : option.zone }}</h2>
        <p>{{ option.description || option.eta }}</p>
        <strong class="price">{{ money(option.cost) }}</strong>
      </article>
    </div>
    <p>Admin akan mengonfirmasi jadwal dan ongkir sesuai alamat tujuan.</p>
    <a class="btn btn-wa justify-self-start" :href="waHref('Halo, saya ingin mengecek area dan biaya pengiriman.')"
      >Tanya ongkir</a
    >
  </StorePolicy>
</template>
