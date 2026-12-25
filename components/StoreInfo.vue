<script setup lang="ts">
const { settings, waHref } = useStoreSettings()
</script>
<template>
  <div class="grid md:grid-cols-2 gap-5">
    <section class="panel flow">
      <span class="eyebrow">Atelier &amp; showroom resmi</span>
      <h2>HappyBouquet Indonesia</h2>
      <p class="text-muted">{{ settings.address }}</p>
      <p>{{ settings.hours }}</p>
      <div>
        <a :href="waHref()" class="link">{{ formatWaDisplay(settings.whatsapp_number) }}</a><br />
        <a :href="'mailto:' + settings.email" class="link">{{ settings.email }}</a>
      </div>
    </section>
    <section class="panel flow !bg-obsidian text-white content-center">
      <Icon name="ph:flower-lotus" class="text-gold text-5xl" />
      <h2>Butuh buket kustom atau hadiah korporasi?</h2>
      <p class="text-ivory">Diskusikan pilihan warna, jumlah, anggaran, dan rencana pengiriman dengan tim kami.</p>
      <a
        class="btn btn-gold justify-self-start"
        target="_blank"
        rel="noopener"
        :href="waHref('Halo HappyBouquet, saya ingin konsultasi tentang pesanan kustom atau korporasi.')"
      >
        <Icon name="ph:whatsapp-logo" />Konsultasi gratis via WA
      </a>
    </section>
  </div>
</template>
