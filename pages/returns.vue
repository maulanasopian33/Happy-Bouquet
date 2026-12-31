<script setup lang="ts">
const { settings, waHref } = useStoreSettings()
useSeo({ title: 'Pengembalian dan penggantian' })
const policySteps = [
  {
    title: 'Foto Bukti',
    icon: 'ph:camera-bold',
    desc: 'Ambil foto buket yang diterima dalam kondisi belum dibuka/dirusak jika ada kerusakan.',
  },
  {
    title: 'Kirim Chat',
    icon: 'ph:chat-teardrop-dots-bold',
    desc: 'Hubungi tim via WhatsApp dengan menyertakan Nomor Pesanan dan foto bukti.',
  },
  {
    title: 'Verifikasi',
    icon: 'ph:shield-check-bold',
    desc: 'Tim akan memvalidasi klaim dan memberikan solusi dalam waktu maksimal 30 menit.',
  },
]

const eligibility = [
  { reason: 'Bunga Layu Saat Diterima', label: 'Refund/Ganti Baru', ok: true },
  { reason: 'Item Tidak Sesuai Order', label: 'Pengiriman Ulang', ok: true },
  { reason: 'Salah Alamat (Kesalahan Kami)', label: 'Pengiriman Ulang', ok: true },
  { reason: 'Tukar Pikiran (Seleranya Berubah)', label: 'Tidak Berlaku', ok: false },
  { reason: 'Kesalahan Alamat (Dari Pembeli)', label: 'Tidak Berlaku', ok: false },
  { reason: 'Tidak Ada yang Menerima', label: 'Tidak Berlaku', ok: false },
]

const refundMethods = computed(() => [
  { label: 'Bank Transfer / E-Wallet', time: '1-3 Hari Kerja', icon: 'ph:bank-bold' },
  {
    label: `${settings.value?.brand_name || 'HappyBouquet'} Credit / Voucher`,
    time: 'Instan (Tersedia Langsung)',
    icon: 'ph:ticket-fill',
  },
])

const refundFaqs = [
  {
    q: 'Bagaimana jika kurir terlambat?',
    a: 'Jika pengiriman terlambat lebih dari 2 jam dari batas slot waktu yang dipilih karena kendala operasional kami, kami akan memberikan voucher kompensasi atau diskon 20%.',
  },
  {
    q: 'Apakah biaya ongkir dikembalikan?',
    a: 'Untuk pengembalian dana penuh (Refund) karena kesalahan kami, biaya ongkir akan dikembalikan sepenuhnya.',
  },
]
</script>
<template>
  <StorePolicy title="Pengembalian dan penggantian" :content="settings.page_returns_content">
    <template v-if="!settings.page_returns_content">
    <section class="panel flow">
      <h2>Cara mengajukan klaim</h2>
      <p>Untuk bunga segar, ajukan klaim paling lambat 2 jam setelah paket diterima.</p>
      <div v-for="s in policySteps" :key="s.title" class="flex gap-3">
        <Icon :name="s.icon" class="text-2xl text-bronze shrink-0" />
        <div>
          <h3>{{ s.title }}</h3>
          <p>{{ s.desc }}</p>
        </div>
      </div>
      <a
        class="btn btn-wa justify-self-start"
        :href="waHref('Halo, saya ingin mengajukan klaim garansi atau pengembalian pesanan.')"
        >Ajukan melalui WhatsApp</a
      >
    </section>
    <section class="panel flow">
      <h2>Kriteria pengembalian</h2>
      <div v-for="s in eligibility" :key="s.reason" class="between border-b border-line pb-3">
        <span>{{ s.reason }}</span
        ><strong class="text-right" :class="s.ok ? 'text-sage' : 'text-muted'">{{ s.label }}</strong>
      </div>
      <h2>Pengembalian dana</h2>
      <p v-for="m in refundMethods" :key="m.label">{{ m.label }} • {{ m.time }}</p>
    </section>
    <details v-for="q in refundFaqs" :key="q.q" class="panel">
      <summary class="font-bold">{{ q.q }}</summary>
      {{ q.a }}
    </details>
    </template>
  </StorePolicy>
</template>
