# Todo: Redesign Storefront — Palet Gold Mewah

- [x] Task 1: Perbarui token gold global
  - Acceptance: `--noir-gold=#C9A227`, hover=`#DFC15A`, dim=`#A88624`, dan line gold memakai rgba yang serasi.
  - Verify: `npm test` dan `npm run build`.
  - Files: `assets/css/main.css`, `nuxt.config.ts`.

- [x] Task 2: Tambahkan guard test palet
  - Acceptance: Test gagal bila primary gold kembali ke amber/yellow dan memastikan token premium tersedia.
  - Verify: `npm test`.
  - Files: `test/theme-gold.test.ts`.

- [x] Task 3: Ganti aksen hardcoded kuning/amber
  - Acceptance: Semua aksen utama memakai `var(--noir-gold)` atau token gold terkait pada shell/home/katalog/PDP/modal/error.
  - Verify: Sweep grep dan `npm test`.
  - Files: kumpulan file `.vue` dan CSS yang ditemukan.

- [x] Task 4: Audit konsistensi visual
  - Acceptance: Tidak ada amber/yellow sebagai primary accent; kontras dan responsif tetap baik.
  - Verify: `npm test`, `npm run build`, preview manual 320/768/1024/1440.
  - Files: tidak ada perubahan kode baru bila audit bersih.

- [x] Task 5: Sinkronkan dokumentasi
  - Acceptance: STATE, register/CR bila dibutuhkan, dan CHANGELOG mencatat hasil redesign.
  - Verify: review diff dokumen.
  - Files: `docs/STATE.md`, `docs/06-maintenance/register.md`, `CHANGELOG.md`.
