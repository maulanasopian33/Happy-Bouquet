# Spec: Redesign Storefront — Palet Gold Mewah

## Objective
Mengubah identitas visual storefront HappyBouquet dari kuning/amber biasa menjadi gold mewah yang cocok dengan latar hitam, dan menerapkan perubahan secara global agar konsisten di seluruh halaman dan komponen.

Pengguna target adalah pelanggan storefront yang menilai kualitas premium pada pertama kali membuka situs. Keberhasilan ditandai dengan palet gold terpadu pada shell, home, katalog, detail produk, checkout, status/error, kontrol aktif, dan elemen aksen.

## Tech Stack
- Nuxt 4.2.1
- Vue 3.5.25
- Tailwind CSS 4.1.17
- CSS custom token di `assets/css/main.css`

## Commands
- Development: `npm run dev`
- Test: `npm test`
- Build: `npm run build`

## Project Structure
- `assets/css/main.css` — token warna dan helper visual global.
- `components/` — shell, kartu produk, modal, PDP, footer, dan elemen interaktif.
- `pages/` — halaman storefront yang memakai token global.
- `app.vue` — shell dan layout global.
- `test/` — test Vitest yang ada.
- `docs/STATE.md`, `docs/06-maintenance/register.md`, `CHANGELOG.md` — sinkronisasi perubahan dokumentasi.

## Color Direction
- Gunakan gold mewah dengan latar hitam: primary `#C9A227`, hover `#DFC15A`, dim `#A88624`, border gold transparan.
- Hindari kuning cerah/amber seperti `#F59E0B`, `#FCD34D`, dan `#D4AF37` sebagai aksen utama.
- `#D4AF37` dipertahankan hanya jika diperlukan sebagai alias kompatibilitas, tetapi satu-satunya sumber kebenaran adalah token `--noir-gold`.
- Semua teks gold pada latar gelap harus memenuhi kontras yang layak dan tidak dipakai sebagai teks kecil tanpa latar pendukung.

## Code Style
- Gunakan token CSS, bukan hex berulang:

```vue
<button class="border-[var(--noir-line)] text-[var(--noir-gold)]">
  Lihat Koleksi
</button>
```

- Hindari mengganti komponen non-navigasi yang belum memiliki tema noir. Gunakan token warna yang sesuai agar perubahan global tidak merusak konteks terang.
- Perubahan visual harus mempertahankan struktur markup dan perilaku interaksi yang ada.

## Testing Strategy
- Jalankan test pada seluruh test unit yang ada: `npm test`.
- Jalankan build utama: `npm run build`.
- Cek responsif manual minimal 320px, 768px, 1024px, dan 1440px.
- Cek Tab keyboard pada tombol/tautan utama, serta kontras label gold pada latar hitam.
- Pencarian pasca-implementasi tidak boleh menemukan hex kuning lama yang masih dipakai sebagai primary accent.

## Boundaries
- Always: gunakan token; commit per langkah logis; update dokumentasi terkait; jalankan test lalu build.
- Ask first: perubahan API, dependensi, layout fungsional, atau semantik interaksi.
- Never: commit secret, mengubah cache/deploy, menghapus test, atau mengubah perilaku checkout demi redesign visual.

## Success Criteria
- Seluruh aksen gold utama memakai token yang sama dan tampak mewah di latar hitam.
- Hex kuning/amber lama tidak lagi menjadi primary accent pada home, shell, katalog, PDP, modal, error, dan status aktif.
- Tidak ada regresi SSR/hydration, error console, atau perubahan perilaku fungsional.
- `npm test` dan `npm run build` lulus.

## Open Questions
- Tidak ada untuk implementasi saat ini: cakupan global disepakati, termasuk home dan seluruh storefront.
