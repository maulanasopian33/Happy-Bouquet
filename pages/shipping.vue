<script setup lang="ts">
const { shippingOptions, settings, waHref } = useStoreSettings()
useSeo({ title: 'Layanan pengiriman' })
</script>
<template>
  <StorePolicy title="Layanan pengiriman" :content="settings.page_shipping_content">
    <p>
      Jadwalkan pengiriman mulai besok. Untuk pesanan pre-order, ikuti waktu persiapan terlama dalam keranjang
      Anda.
    </p>
    <div class="grid sm:grid-cols-2 gap-4">
      <article v-for="option in shippingOptions" :key="option.id" class="panel flow">
        <Icon name="ph:truck" class="text-3xl text-bronze" />
        <h2 class="!text-xl">{{ option.name }}</h2>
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
