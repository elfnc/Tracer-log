# UI_UX_DESIGN.md — DailyLog

**Design Direction:** Warm Creative Workspace + Hybrid Glass
**Platform:** Desktop-first, responsive
**Konsep:** "Warm Studio" — meja kerja desainer yang rapi: kertas krem hangat, tinta gelap, aksen indigo-violet, dan sentuhan hybrid glass yang ringan.

- Visual style: Clean, hangat, fungsional, ramah.
- Inspirasi: Linear (struktur), Notion/Figma (kehangatan creative tool).
- Primary color: Indigo-violet.
- Background: Krem hangat.
- Typography: Plus Jakarta Sans.
- Layout: Compact tapi lega, terstruktur.
- Interaction: Langsung, bisa ditebak, minim friksi.
- Target pengguna: Design Tracer lintas generasi (milenial hingga boomer, termasuk usia 50+).

---

## 1. Design Principles

### 1.1 Clean & Functional
Setiap elemen UI harus punya tujuan. Hindari dekorasi yang tidak membantu workflow.

### 1.2 Playful di Aksen, Netral di Area Kerja
Sekitar 90% UI netral (krem, putih hangat, tinta gelap). Karakter playful hanya muncul di:
- Warna primary dan aksen kecil
- Radius yang lebih bulat
- Microcopy yang ramah
- Empty state dan toast
- Wordmark logo

Area kerja (kartu Kanban, form, tabel, preview laporan) tetap tenang dan tidak ramai.

### 1.3 Information Hierarchy
Urutan prioritas visual:
1. R# — identitas utama work.
2. Customer — konteks pekerjaan.
3. Status — progres pekerjaan.
4. Notes indicator — informasi internal.
5. Metadata — tanggal dan waktu.

### 1.4 Minimal Interaction
- Form input singkat.
- Modal khusus untuk tambah pekerjaan baru (termasuk lampiran gambar opsional maks. 2 MB per file).
- Halaman detail terpisah (`/work/:id`) untuk melihat, mengedit, dan mengelola lampiran gambar pekerjaan.
- Inline status update (drag-and-drop di Kanban maupun selector di halaman detail).
- Salin laporan WhatsApp dengan satu klik atau export kartu rekap gambar (Pearl Glass).
- Hindari navigasi bertingkat.

### 1.5 Ramah Semua Usia
- Kontras teks minimal WCAG AA (4.5:1 untuk teks, 3:1 untuk komponen UI).
- Target klik minimal 36px (desktop) dan 44px (mobile).
- Jangan mengandalkan warna saja; status selalu disertai label teks.
- Pola interaksi konvensional (sidebar kiri, tombol berlabel jelas).

### 1.6 Consistency
Komponen, spacing, warna, typography, dan pola interaksi konsisten di seluruh halaman. Semua nilai visual memakai design tokens.

---

## 2. Color System

Menggunakan warm creative workspace palette dengan sentuhan hybrid glass (`glass-card` translucent surface dengan `backdrop-filter: blur(10px)` dan warm ambient mesh pada body). Untuk kartu rekap laporan gambar (`ReportImageTemplate`), digunakan tema **Pearl Glass** (`#F4F6FA` Base, `#1F2A44` Deep Navy, `#5B5BD6` Digital Indigo).

### 2.1 Light Mode

| Token | Value | Keterangan |
| :--- | :--- | :--- |
| `--bg` | `#FAF7F2` | Background aplikasi (krem hangat) |
| `--surface` | `#FFFFFF` | Card, sidebar, modal |
| `--surface-muted` | `#F4EFE7` | Area sekunder, header kolom Kanban, hover row |
| `--border` | `#E8E1D5` | Border default |
| `--border-strong` | `#D6CCBB` | Border hover / input |
| `--text` | `#2A2420` | Teks utama |
| `--text-secondary` | `#5C534A` | Teks sekunder |
| `--text-muted` | `#766C63` | Metadata (tetap ≥ 4.5:1 di atas `--bg`) |
| `--primary` | `#5B4BDB` | Tombol utama, nav aktif, focus ring |
| `--primary-hover` | `#4A3BC4` | Hover primary |
| `--primary-soft` | `#EEEBFC` | Background nav aktif, highlight lembut |
| `--primary-soft-text` | `#4A3BC4` | Teks di atas `--primary-soft` |
| `--on-primary` | `#FFFFFF` | Teks di atas tombol primary (kontras ±6:1) |
| `--accent` | `#F5C84B` | Aksen kecil (titik, highlight, wordmark). **Bukan untuk teks** |
| `--accent-soft` | `#FDF3D1` | Background highlight lembut |
| `--danger` | `#C2410C` | Tombol hapus / error (terracotta tua, selaras palet hangat) |
| `--danger-soft` | `#FDEBDD` | Background danger lembut |

### 2.2 Dark Mode (Warm Charcoal)

| Token | Value |
| :--- | :--- |
| `--bg` | `#1C1815` |
| `--surface` | `#26211D` |
| `--surface-muted` | `#2F2924` |
| `--border` | `#3A332C` |
| `--border-strong` | `#4D443B` |
| `--text` | `#F5F0E8` |
| `--text-secondary` | `#CFC6B8` |
| `--text-muted` | `#A39A8D` |
| `--primary` | `#8B7DF5` |
| `--primary-hover` | `#A094F8` |
| `--primary-soft` | `#2D2754` |
| `--primary-soft-text` | `#C4BCFB` |
| `--on-primary` | `#1C1815` |
| `--accent` | `#F5C84B` |
| `--danger` | `#F08A5D` |
| `--danger-soft` | `#3B2318` |

> **Penting:** di dark mode, primary lebih terang sehingga teks tombol memakai warna gelap (`--on-primary: #1C1815`), bukan putih. Putih di atas `#8B7DF5` hanya ±3.3:1 dan gagal AA.

### 2.3 Status Colors (Tinted Badges)

Logika warna tetap konvensional agar langsung dipahami. Selalu ada label teks. Badge memakai tint solid ringan dengan border tipis (tanpa blur).

| Status | Light (bg / text / border) | Dark (bg / text / border) |
| :--- | :--- | :--- |
| PROGRESS | `amber-100` / `amber-800` / `amber-300` | `amber-400/15` / `amber-300` / `amber-400/30` |
| SELESAI | `emerald-100` / `emerald-800` / `emerald-300` | `emerald-400/15` / `emerald-300` / `emerald-400/30` |
| REVISI PROGRESS | `rose-100` / `rose-800` / `rose-300` | `rose-400/15` / `rose-300` / `rose-400/30` |
| REVISI SELESAI | `sky-100` / `sky-800` / `sky-300` | `sky-400/15` / `sky-200` / `sky-400/30` |

Catatan: REVISI SELESAI memakai sky (biru muda), bukan cyan, agar jelas berbeda dari indigo primary dan dari emerald.

### 2.4 Header Kolom Kanban

Setiap kolom memiliki **titik warna kecil (8px)** di samping judul, memakai warna status yang sama. Background kolom tetap `--surface-muted`. Jangan mewarnai seluruh kolom.

---

## 3. Typography

Font: **Plus Jakarta Sans** (tidak memakai Inter).

| Element | Size | Weight |
| :--- | :--- | :--- |
| Page Title | 26px | 600 |
| Section Title | 17px | 600 |
| Card Title (R#) | 15px | 600 |
| Body | 15px | 400 |
| Label | 13px | 500 |
| Metadata | 13px | 400 |
| Button | 15px | 500 |

Rules:
- Ukuran minimum teks apa pun: 13px.
- Line-height body 1.5.
- Jangan uppercase pada semua heading.
- Uppercase hanya untuk status dan label laporan yang memang mengikuti format kantor.
- Angka statistik di dashboard boleh 28–32px, tetapi tidak lebih besar.

---

## 4. Layout System

```
┌──────────────────────────────────────────────────────────┐
│ ┌───────────────┬──────────────────────────────────────┐ │
│ │ DailyLog      │                                      │ │
│ │               │ Page Header                          │ │
│ │ WORKSPACE     │                                      │ │
│ │ Dashboard     │ Page Content                         │ │
│ │ Task Mgmt     │                                      │ │
│ │ Daily Report  │                                      │ │
│ │ Work History  │                                      │ │
│ │               │                                      │ │
│ │ ADMIN         │                                      │ │
│ │ Admin Report  │                                      │ │
│ │               │                                      │ │
│ │ Settings      │                                      │ │
│ └───────────────┴──────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

### Sidebar
- Width: 240px (mode ciut: 72px, icon-only).
- Background: `--surface`.
- Border-right: 1px solid `--border`.
- Logo: wordmark **DailyLog** dengan satu titik atau huruf "L" berwarna `--accent`.
- Ikon navigasi: Lucide, 20px.
- Item aktif: background `--primary-soft`, teks `--primary-soft-text`, indikator kiri 3px `--primary`.
- Profile section di bagian bawah.
- Collapse manual (state tersimpan di `localStorage`) dan otomatis di layar kecil.

### Main Content
- Max-width: 1440px.
- Padding desktop: 24px (mobile: 16px).
- Page header: title, deskripsi singkat, action button di kanan.

---

## 5. Dashboard UI

```
┌──────────────────────────────────────────────────────────┐
│ Dashboard                             [+ Tambah Pekerjaan]│
│ Senin, 30 November 2026                                  │
├──────────────────────────────────────────────────────────┤
│  Total Hari Ini   Selesai     Dalam Proses    Revisi     │
│  12               7           3               2          │
├──────────────────────────────────────────────────────────┤
│ Pekerjaan Terbaru                      Lihat semua →     │
│ R# 2610240    GIS       REVISI SELESAI                   │
│ R# 2611138    GIS       PROGRESS                         │
│ R# 2611140    ABC       SELESAI                          │
├──────────────────────────────────────────────────────────┤
│ Laporan Harian                                           │
│ Lihat atau buat laporan hari ini                         │
│                                    [Buka Laporan →]      │
└──────────────────────────────────────────────────────────┘
```

Guidelines:
- Statistik berupa angka sederhana; titik warna kecil sebagai penanda, bukan ikon besar.
- Tanpa chart pada MVP.
- Pekerjaan Terbaru memakai compact list.
- Quick action mudah dijangkau.
- Boleh ada sapaan singkat yang ramah (misal "Selamat siang, Elfrian"), satu baris saja.

---

## 6. Task Management (Kanban Board) UI

Kolom: `PROGRESS` · `SELESAI` · `REVISI PROGRESS` · `REVISI SELESAI`

```
┌───────────────────────────────────────────────────────────────┐
│ Task Management                       [+ Tambah Pekerjaan]    │
│ Kelola alur pekerjaan dan geser kartu antar status            │
├───────────────────────────────────────────────────────────────┤
│ [Cari R# / Customer]                       [Filter Tanggal]   │
├───────────────────────────────────────────────────────────────┤
│ ● PROGRESS     ● SELESAI    ● REVISI PROGRESS ● REVISI SELESAI│
│ ┌───────────┐ ┌───────────┐ ┌───────────┐    ┌───────────┐   │
│ │ R# 2611138│ │ R# 2610240│ │ R# 2611140│    │ R# 2611100│   │
│ │ GIS       │ │ GIS       │ │ ABC       │    │ XYZ       │   │
│ └───────────┘ └───────────┘ └───────────┘    └───────────┘   │
│ + Tambah       + Tambah      + Tambah         + Tambah       │
└───────────────────────────────────────────────────────────────┘
```

### Work Card
- Background `--surface`, border 1px `--border`.
- Radius: 12px. Padding: 12–14px.
- Tanpa shadow (atau shadow sangat tipis).
- R# sebagai heading, customer sebagai teks sekunder.
- Status tidak ditampilkan di dalam card (sudah ditunjukkan kolomnya).
- Notes indicator: ikon kecil (Lucide `sticky-note` / `lock`).
- Hover: border menjadi `--border-strong`, cursor pointer, tanpa scale animation.
- Saat di-drag: border `--primary`, background `--primary-soft`, sedikit transparan.
- Drop zone kolom: highlight `--primary-soft` dengan border putus-putus `--primary`.
- Saat kartu dipindah ke SELESAI: animasi centang halus (≤ 300ms), dinonaktifkan jika `prefers-reduced-motion`.

---

## 7. Work Detail Modal

```
┌──────────────────────────────────────────────┐
│ Detail Pekerjaan                       ×     │
├──────────────────────────────────────────────┤
│ R#                                           │
│ [ 2610240                                 ]  │
│ Customer                                     │
│ [ GIS                                     ]  │
│ Status                                       │
│ [ REVISI SELESAI                        ▼ ]  │
│ Tanggal Kerja                                │
│ [ 13 November 2026                        ]  │
│ Catatan Internal                             │
│ ┌──────────────────────────────────────────┐ │
│ │ Area: 12, 14, 18                         │ │
│ └──────────────────────────────────────────┘ │
│ Catatan ini tidak ikut dalam laporan.        │
├──────────────────────────────────────────────┤
│ [Hapus]                     [Batal] [Simpan] │
└──────────────────────────────────────────────┘
```

Rules:
- Max-width 520px, radius 16px. Mobile: full-screen.
- Textarea catatan dapat diperbesar.
- Simpan = primary. Hapus = destructive (`--danger`).
- Tutup dengan Escape atau klik overlay (dengan peringatan jika ada perubahan belum disimpan).
- Konfirmasi sebelum hapus.
- Helper text "tidak ikut dalam laporan" di bawah catatan untuk menenangkan pengguna.

---

## 8. Daily Report UI

Halaman terpenting setelah Kanban Board.

```
┌──────────────────────────────────────────────────────────┐
│ Laporan Harian                                           │
│ Buat laporan pekerjaan harian                            │
├──────────────────────────────────────────────────────────┤
│ Tanggal Laporan                                          │
│ [ Jumat, 13 November 2026           ]                    │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ Rekap laporan, Jumat 13 - 11 - 2026                  │ │
│ │ Nama : Elfrian T. Setiawan                           │ │
│ │ divisi : digital printing                            │ │
│ │ bagian : designer junior                             │ │
│ │                                                      │ │
│ │ R# 2610240 / GIS / REVISI SELESAI                    │ │
│ │ R# 2611138 / GIS / PROGRESS                          │ │
│ └──────────────────────────────────────────────────────┘ │
│              [Simpan Laporan]  [ Salin Laporan ]         │
└──────────────────────────────────────────────────────────┘
```

Guidelines:
- Preview plain text, font monospace atau sans-serif sederhana, ukuran min 15px.
- **Salin Laporan** = primary CTA, ukuran besar (tinggi 44px).
- **Simpan Laporan** = tombol sekunder (outline).
- Feedback lewat toast: "Laporan tersalin, tinggal paste ke WhatsApp!"
- Catatan internal tidak pernah tampil di preview.
- Mobile: tombol Salin Laporan sticky di bawah.

---

## 9. Component Design System

```
components/
├── ui/
│   ├── AppButton.vue
│   ├── AppInput.vue
│   ├── AppSelect.vue
│   ├── AppTextarea.vue
│   ├── AppModal.vue
│   ├── AppBadge.vue
│   ├── AppToast.vue
│   ├── AppDropdown.vue
│   ├── AppDatePicker.vue
│   └── AppEmptyState.vue
├── work/
│   ├── WorkCard.vue
│   ├── WorkForm.vue
│   ├── WorkDetailModal.vue
│   ├── WorkNotes.vue
│   └── WorkStatusBadge.vue
├── kanban/
│   ├── KanbanBoard.vue
│   └── KanbanColumn.vue
└── report/
    ├── ReportPreview.vue
    └── ReportGenerator.vue
```

### Spacing Scale

| Token | Value |
| :--- | :--- |
| 1 | 4px |
| 2 | 8px |
| 3 | 12px |
| 4 | 16px |
| 5 | 20px |
| 6 | 24px |
| 8 | 32px |
| 10 | 40px |

### Radius

| Element | Radius |
| :--- | :--- |
| Input | 8px |
| Button | 8px |
| Badge | 6px |
| Card | 12px |
| Column | 12px |
| Modal | 16px |
| Toast | 12px |

### Interaction
- Transition: 150ms ease.
- Focus ring: 2px `--primary` dengan offset 2px (selalu terlihat saat navigasi keyboard).
- Button hover: pergeseran warna ke `--primary-hover`.
- Modal: fade halus.
- Toast: slide/fade singkat, tampil ±3 detik.
- Drag-and-drop: highlight lembut.
- Hormati `prefers-reduced-motion`.

### Empty State & Microcopy
Empty state memakai ilustrasi/ikon sederhana (Lucide atau SVG ringan dengan warna `--primary-soft` dan `--accent`), judul singkat, satu kalimat penjelasan, dan satu tombol aksi.

| Konteks | Copy |
| :--- | :--- |
| Dashboard kosong | "Belum ada kerjaan hari ini. atau catat pekerjaan pertama." |
| Kolom Kanban kosong | "Belum ada pekerjaan di sini." |
| Riwayat kosong | "Belum ada riwayat. Pekerjaan yang kamu catat akan muncul di sini." |
| Salin berhasil | "Laporan tersalin, tinggal paste ke WhatsApp!" |
| Simpan berhasil | "Pekerjaan tersimpan." |
| Hapus (konfirmasi) | "Hapus pekerjaan ini? Tindakan ini tidak bisa dibatalkan." |

Tone: hangat, singkat, sopan. Tidak lebay, tidak memakai slang berat (agar nyaman untuk pengguna lintas generasi).

---

## 10. Responsive Behavior

| Breakpoint | Layout |
| :--- | :--- |
| Desktop ≥ 1280px | Sidebar penuh + Kanban 4 kolom |
| Tablet 768–1279px | Sidebar collapsible + Kanban scroll horizontal |
| Mobile < 768px | Navigasi ringkas + Kanban scroll horizontal |

Mobile priorities:
- Tambah Pekerjaan tetap mudah dijangkau.
- Work detail full-screen modal.
- Preview laporan nyaman dibaca.
- Tombol Salin Laporan sticky di bawah.
- Tidak memaksakan empat kolom Kanban tampil sekaligus.

---

## 11. UX Rules

- Semua form punya label jelas; jangan mengandalkan placeholder sebagai label.
- Setiap aksi memberi feedback (toast atau perubahan state).
- Jangan menghapus work tanpa konfirmasi.
- Search bekerja berdasarkan R# dan customer.
- Filter tanggal konsisten di semua halaman.
- Empty state menjelaskan apa yang bisa dilakukan pengguna.
- Jangan membuat dashboard penuh statistik yang tidak dibutuhkan.
- **Playful hanya di aksen warna, radius, microcopy, empty state, toast, dan logo.** Area kerja tetap tenang.
- Hybrid glass digunakan secara terkendali pada panel/kartu utama (`glass-card`) agar tetap ringan dan mudah dibaca di light maupun dark mode.
- Hindari emoji sebagai pengganti ikon UI.
- Tidak menggunakan font Inter.
- Tidak ada animasi dekoratif yang tidak mendukung workflow.
- Warna tidak boleh menjadi satu-satunya pembeda informasi.
- Aksen kuning (`--accent`) tidak dipakai sebagai warna teks.

---

## 12. Final Design Acceptance Criteria

- Visual hangat, bersih, dan konsisten.
- Tidak ada dekorasi berlebihan atau elemen yang hanya dekoratif tanpa fungsi.
- Dashboard mudah dipahami dalam sekali lihat.
- Kanban nyaman untuk pekerjaan harian; kartu ringkas dan mudah dipindai.
- Work detail mudah diedit.
- Catatan internal terpisah dari laporan.
- Preview Daily Report menyerupai output WhatsApp.
- Salin Laporan mudah ditemukan.
- Light mode dan dark mode konsisten.
- Semua teks lolos kontras WCAG AA (≥ 4.5:1), komponen UI ≥ 3:1.
- Terbaca dan nyaman dipakai oleh pengguna usia 50+ (font min 13px, body 15px, target klik besar).
- Responsif di desktop, tablet, dan mobile.
- Semua komponen memakai design tokens.

**Kesimpulan:** DailyLog harus terasa seperti studio kerja yang rapi dan ramah: hangat dan sedikit playful, tetapi tetap alat kerja profesional yang cepat dan mudah dipakai siapa pun.