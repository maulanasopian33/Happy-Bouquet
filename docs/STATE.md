# HappyBouquet — Status storefront

Diperbarui 2 Januari 2027. CR-0025 dalam pengerjaan.

## Implementasi
- CR-0025 — Rancang pilihan rekening transfer, pembayaran terverifikasi dan invoice pesanan toko.
- CR-0024 — Gerakkan dua bilah gunting, lenturkan pita saat terpotong dan tambahkan pratinjau, seretan serta pengurangan gerak.
- CR-0024 — Tetapkan interaksi dan uji peresmian dengan pratinjau khusus admin.
- CR-0023 — Periksa akses saat tab belanja kembali aktif, validasi kontak pengumuman dan dokumentasikan langkah peresmian.
- CR-0023 — Tampilkan pilihan produk, nominal per konfigurasi, spesifikasi, dan tautan kanal aktif di halaman produk dan tautan toko.
- CR-0023 — Hubungkan status dari panel ke navigasi dan SSR, perbarui pengumuman otomatis dan izinkan gunting pita hanya lewat panel.
- CR-0023 — Rancang halaman status publik, peresmian admin dan opsi produk.
- CR-0018 — Tampilkan lima topik bantuan, isi terurut dari panel, tanggal berlaku dan tindakan sesuai halaman pada layar ponsel dan desktop.
- CR-0018 — Rancang navigasi lima halaman bantuan dan kebijakan toko.
- CR-0016 — Identitas dan harga produk dari data terbit, kebijakan opsional, URL per SKU, gambar dagang di sitemap bertahap dan rincian pilihan di llms-full.txt.
- CR-0016 — Harga awal di ponsel, galeri dan teks alternatif, stok dan URL ukuran, kategori tersedia, label paket, pengiriman dan satu peristiwa tambah keranjang.
- CR-0016 — Tetapkan kontrak perubahan produk, perlindungan data dan kriteria penerimaan editor serta SEO.
- CR-0014 — Jam dan hari libur mengikuti profil toko, kategori memiliki breadcrumb yang terlihat dan foto generik tidak dinyatakan sebagai foto produk. Pengembalian menunggu persetujuan indeks. Uji lokal 40 kasus dan 22 URL sitemap lulus.
- CR-0014 — Tautan Google Business /produk menuju slug resmi dengan 301. Pelacakan menyimpan hingga 20 bukti selama tujuh hari agar pembelian berikutnya tidak menghapus akses ulasan. Halaman pengiriman menjelaskan area, pickup dan jadwal.
- CR-0014 — Pencatatan aksi produk dan sesi checkout tanpa nomor order. Batasi Google Analytics pada domain produksi dan hilangkan query URL dari pageview.
- CR-0014 — Lacak pesanan selesai untuk mengulas produk. Hanya rating hasil moderasi ditampilkan di detail dan JSON-LD.
- CR-0014 — Crawler mengikuti origin toko, status aktif dan noindex, area layanan dan kebijakan GPTBot. Sumber gagal memberi 503. Sitemap hanya menyertakan waktu perubahan yang tersedia.
- CR-0014 — Katalog dan kategori memakai filter API, tautan halaman dan canonical, harga pilihan awal, metadata terbit, JSON-LD serta foto responsif. Verifikasi 39 tes dan SSR lokal.
- CR-0014 — Checkout Web dua langkah dan WhatsApp satu langkah memakai estimasi server, identitas opsi, hadiah, promo, izin pengingat, fokus keyboard dan bukti privat. Build dan 36 tes lulus.
- CR-0014 — Tetapkan kriteria penerimaan checkout, katalog, GEO dan penerbitan metadata.
- Seluruh halaman memakai Obsidian, Lotus Gold dan Warm Ivory. Font disajikan lokal oleh modul Google Fonts Nuxt.
- Enam tampilan utama, menu ponsel dan tablet, komponen pendukung, footer resmi empat kelompok, kontak Leuwiliang serta SEO sudah diselaraskan.
- Katalog mengikuti semua produk aktif API. Produk uji tetap ditampilkan atas keputusan pemilik. Banner yang gagal dimuat digantikan foto buket lokal.
- Jadwal minimal H+1 WIB mengikuti durasi pre-order terlama. Keranjang dan favorit memakai penyimpanan perangkat.
- Pesanan tamu kanal Web dan WhatsApp memakai POST /api/orders/public. Konfirmasi pembayaran manual tanpa nomor rekening. Konsultasi dan permintaan Warta Botani langsung ke WhatsApp.
- Checkout CR-0013 mengirim ID produk/varian dan key idempotensi; API menghitung harga, ongkir estimasi, DP, dan stok dari database. Status publik mendukung DP/pelunasan dan cancel dengan pengembalian stok satu kali.
- /tracking dan /lacak-pesanan menerima ?order= dan menampilkan status publik API. Cache produksi tetap Upstash.

## Verifikasi
- Verifikasi CR-0014 lulus 40 pengujian dalam enam berkas dan build Windows x64. Pemeriksaan Chrome pada 360 piksel mencakup pembelian kedua, pelacakan privat, DP, pelunasan, moderasi dan publikasi SEO.
- Chrome lokal memeriksa 21 rute pada 360, 390, 640, 768, 1024, 1280, dan 1440 piksel. Tidak ditemukan luapan horizontal atau peringatan hidrasi pada pemeriksaan akhir.
- Simulasi API lokal mencakup keranjang, pilihan produk, kedua jalur checkout, respons 422, pelacakan, pembatalan, dan respons 429. Tidak ada pesanan produksi yang dibuat.

## Catatan rilis
- Commit telah dikirim ke master tanpa tag atau deploy. Buat artefak pada platform target karena Sharp bergantung pada arsitektur.
- Jalankan migrasi API terlebih dahulu dan verifikasi konfigurasi Upstash, worker reservasi, kas awal serta perizinan indeks sebelum rilis.
- Verifikasi CR-0013 belum berjalan lokal: Node.js tidak aktif dan sandbox menolak akses NVM. Jalankan CI serta migrasi API sebelum rilis. Repo panel admin tidak tersedia di workspace ini; endpoint pelunasan perlu dipakai panel.
- Saat audit, dua produk aktif merupakan produk uji, dua gambar banner tidak ditemukan dan promo sudah kedaluwarsa. Pengelolaan konten tetap melalui panel admin.
- Riwayat tersedia di register, roadmap T22 dan CHANGELOG.md.
