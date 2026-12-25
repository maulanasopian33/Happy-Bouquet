# HappyBouquet — Status storefront

Diperbarui 25 Desember 2026. Versi 0.3.0-dev. T22 dan CR-0012 selesai di cabang master lokal.

## Implementasi
- Seluruh halaman memakai Obsidian, Lotus Gold dan Warm Ivory. Font disajikan lokal oleh modul Google Fonts Nuxt.
- Enam tampilan utama, menu ponsel dan tablet, komponen pendukung, footer resmi empat kelompok, kontak Leuwiliang serta SEO sudah diselaraskan.
- Katalog mengikuti semua produk aktif API. Produk uji tetap ditampilkan atas keputusan pemilik. Banner yang gagal dimuat digantikan foto buket lokal.
- Jadwal minimal H+1 WIB mengikuti durasi pre-order terlama. Keranjang dan favorit memakai penyimpanan perangkat.
- Pesanan tamu kanal Web dan WhatsApp memakai POST /api/orders/public. Konfirmasi pembayaran manual tanpa nomor rekening. Konsultasi dan permintaan Warta Botani langsung ke WhatsApp.
- /tracking dan /lacak-pesanan menerima ?order= dan menampilkan status publik API. Cache produksi tetap Upstash.

## Verifikasi
- npm test lulus 35 pengujian dalam lima berkas, dilanjutkan npm run build yang lulus di Windows x64.
- Chrome lokal memeriksa 21 rute pada 360, 390, 640, 768, 1024, 1280, dan 1440 piksel. Tidak ditemukan luapan horizontal atau peringatan hidrasi pada pemeriksaan akhir.
- Simulasi API lokal mencakup keranjang, pilihan produk, kedua jalur checkout, respons 422, pelacakan, pembatalan, dan respons 429. Tidak ada pesanan produksi yang dibuat.

## Catatan rilis
- Belum ada push, tag atau deploy. Buat artefak pada platform target melalui alur deploy yang ada. Build lokal menyertakan biner Sharp untuk Windows.
- Penetapan stok, harga dan idempotensi di sisi server tetap dalam CR-0011. API saat ini menerima harga satuan dari klien. Ongkir dicatat di catatan dan dikonfirmasi admin.
- Saat audit, dua produk aktif merupakan produk uji, dua gambar banner tidak ditemukan dan promo sudah kedaluwarsa. Pengelolaan konten tetap melalui panel admin.
- Riwayat tersedia di register, roadmap T22 dan CHANGELOG.md.
