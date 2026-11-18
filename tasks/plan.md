# Implementation Plan: Redesign Storefront — Palet Gold Mewah

## Overview
Membangun satu sumber kebenaran warna gold mewah di `assets/css/main.css`, lalu mengganti pemakaian kuning/amber hardcoded pada shell dan konten storefront tanpa mengubah layout atau perilaku.

## Architecture Decisions
- Pertahankan token `--noir-gold`, `--noir-gold-hover`, `--noir-gold-dim`, dan `--noir-line` sebagai API visual.
- Jadikan `#C9A227` sebagai gold primary, `#DFC15A` sebagai hover, dan `#A88624` sebagai dim.
- Gunakan warna hardcoded hanya bila komponen belum terhubung ke `.noir-shell/.noir-home` atau untuk data visual (mis. rating) yang semestinya memakai token.
- Jangan menambah dependensi visual atau mengubah struktur komponen.

## Task List

### Phase 1: Foundation
- [x] Task 1: Perbarui token gold global dan meta theme-color.
- [x] Task 2: Tambahkan guard test untuk memastikan primary/dim/hover gold tidak kembali ke amber.

### Checkpoint: Foundation
- [ ] Test pivot warna lulus dan build tetap bersih.

### Phase 2: Global Sweep
- [x] Task 3: Ganti aksen hardcoded kuning/amber pada shell, home, katalog, PDP, modal, dan error.
- [x] Task 4: Periksa seluruh variannya dan pastikan tidak ada primary accent kuning tersisa.

### Checkpoint: Global Sweep
- [ ] Tidak ada hex kuning/amber lama pada primary accent.
- [ ] Test dan build lulus.

### Phase 3: Documentation
- [x] Task 5: Sinkronkan STATE, register, roadmap jika perlu, CHANGELOG, dan commit atomik.

### Checkpoint: Complete
- [ ] Semua acceptance criteria spec terpenuhi.
- [ ] Versi visual siap untuk preview manual dan deploy.

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Hex kuning tersisa pada komponen tertentu | Accent tampak tidak konsisten | Sweep berkas Vue/CSS dan tes guard |
| Kontras gold terhadap hitam terlalu rendah | Teks sulit dibaca | Gunakan gold primary di kontrol/ikon dan champagne untuk teks |
| Perubahan global memengaruhi halaman terang | Warna tidak cocok | Batasi penggunaan `.noir-*` dan token pada konteks yang memang gelap |

## Open Questions
- Tidak ada; cakupan dan arah gold sudah disepakati.
