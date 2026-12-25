<script setup lang="ts">
const { settings } = useStoreSettings()
useSeo({ title: 'Kebijakan privasi' })
const sections = [
  {
    title: '1. Informasi yang Kami Kumpulkan',
    content:
      'Kami mengumpulkan informasi yang Anda berikan langsung kepada kami saat melakukan pemesanan, membuat akun, atau menghubungi tim layanan kami. Hal ini termasuk:\n\n• Identitas Dasar: Nama, alamat email, dan nomor telepon.\n• Pengiriman: Alamat tujuan dan detail penerima kebahagiaan Anda.\n• Transaksi: Riwayat pembelian dan pilihan bunga favorit Anda.',
  },
  {
    title: '2. Penggunaan Data Anda',
    content:
      'Data Anda digunakan semata-mata untuk memberikan layanan terbaik, termasuk:\n\n• Memproses pengiriman buket bunga tepat waktu.\n• Mengirimkan update pelacakan pesanan secara real-time.\n• Memberikan rekomendasi bunga berdasarkan preferensi Anda melalui program loyalitas.',
  },
  {
    title: '3. Keamanan Informasi',
    content:
      'Kami mengimplementasikan enkripsi standar industri (SSL/TLS) untuk melindungi transmisi data sensitif Anda. HappyBouquet tidak pernah menyimpan informasi kartu kredit secara langsung. Konfirmasi pembayaran dilakukan melalui WhatsApp admin.',
  },
  {
    title: '4. Berbagi Informasi dengan Pihak Ketiga',
    content:
      'Kami hanya berbagi data Anda dengan mitra terpercaya untuk tujuan operasional, seperti:\n\n• Kurir logistik untuk pengantaran buket.\n• Mitra pembayaran untuk verifikasi transaksi.\n• Kami tidak akan pernah menjual data pribadi Anda kepada pihak iklan manapun.',
  },
]
</script>
<template>
  <StorePolicy title="Kebijakan privasi" :content="settings.page_privacy_content" :sections="sections">
    <div class="notice">
      Pertanyaan seputar privasi? <a class="link" :href="'mailto:' + settings.email">{{ settings.email }}</a>
    </div>
  </StorePolicy>
</template>
