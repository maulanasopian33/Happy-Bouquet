<script setup lang="ts">
const { settings } = useStoreSettings()
useSeo({ title: 'Ketentuan layanan' })
const defaultTerms = [
  {
    title: 'Keaslian & Variabilitas Produk',
    content:
      'Setiap buket bunga adalah karya tangan unik. Kami berupaya keras untuk mencocokkan desain dengan foto katalog.\n\n• Musiman: Jika bunga tertentu tidak tersedia, kami akan menggantinya dengan nilai yang setara atau lebih tinggi.\n• Visual: Warna bunga dapat sedikit berbeda karena pencahayaan atau resolusi layar Anda.',
  },
  {
    title: 'Ketentuan Pembayaran',
    content:
      'Pembayaran harus diselesaikan secara penuh sebelum pesanan diproses dan dikirim.\n\n• Harga: Semua harga yang tertera sudah termasuk pajak yang berlaku.\n• Voucher: Penggunaan kode promo hanya berlaku satu kali per transaksi kecuali dinyatakan lain.',
  },
  {
    title: 'Tanggung Jawab Akun',
    content:
      'Anda bertanggung jawab untuk menjaga kerahasiaan informasi akun dan kata sandi Anda.\n\n• Akurasi: Anda setuju untuk memberikan informasi yang akurat dan terkini untuk kemudahan pengiriman.\n• Penyalahgunaan: Kami berhak menonaktifkan akun yang terindikasi melakukan penipuan atau spam.',
  },
  {
    title: 'Hak Kekayaan Intelektual',
    content:
      'Seluruh konten dalam situs web (foto, teks, logo, desain) adalah milik eksklusif kami.\n\n• Larangan: Dilarang keras menggandakan atau menyebarluaskan konten tanpa izin tertulis.\n• Lisensi: Penggunaan logo kami oleh pihak ketiga hanya diperbolehkan untuk keperluan rujukan media resmi.',
  },
]
</script>
<template>
  <StorePolicy title="Ketentuan layanan" :content="settings.page_terms_content" :sections="defaultTerms" />
</template>
