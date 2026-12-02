# DailyLog

> **Log it. Report it.** — Personal Worklog & WhatsApp Daily Report Generator
>
> Modern, minimal, and local-first productivity tool to manage daily graphic design / tracing jobs, attach visual previews, and generate one-click WhatsApp text & PNG image reports.

---

## 📌 Project Overview

**DailyLog** adalah aplikasi web personal yang dirancang khusus untuk mempermudah **Design Tracer** dalam mencatat, mengelola, dan memantau pekerjaan harian (berdasarkan nomor design dan nama pelanggan), melampirkan gambar hasil desain, serta menghasilkan rekap laporan kerja harian dalam format **teks WhatsApp** maupun **kartu gambar PNG** siap bagikan.

Aplikasi ini beroperasi dengan filosofi **Local-First** — tanpa backend, tanpa login akun, dan tanpa server database terpusat. Seluruh data teks maupun file gambar (`Blob`) tersimpan aman dan privat di dalam peramban (*browser*) komputer masing-masing.

---

## ✨ Fitur Utama

### 1. 📊 Dashboard
* **Greeting & Tanggal Lokal**: Sapaan sesuai waktu (*Selamat pagi/siang/sore/malam*) beserta penunjuk hari dan tanggal lokal Indonesia.
* **Ringkasan Aktivitas**: Statistik reaktif pekerjaan hari ini (*Total Hari Ini*, *Dalam Proses*, *Selesai*).
* **Pekerjaan Terbaru & Aksi Cepat**: Daftar pekerjaan terbaru dengan badge status dan pintasan langsung menuju **Workspace**.

### 2. 🧩 Unified Workspace (`/workspace`)
Menggabungkan **Task Management (Kanban)** dan **Live Daily Report** dalam satu halaman (*split 2-pane* di desktop, *segmented switcher* di mobile/tablet):
* **Kanban 2 Status Sederhana**:
  * `PROGRESS` (otomatis *carry-over* ke hari berikutnya jika belum selesai)
  * `SELESAI`
* **Drag & Drop + Quick Toggle**: Geser kartu antar kolom atau klik langsung tombol aksi cepat (**Tandai Selesai** / **Kembalikan**) pada kartu.
* **Tambah Cepat & Multi-Input**:
  * Tombol **Simpan & Tambah Lagi** untuk mencatat banyak pekerjaan berturut-turut tanpa menutup modal.
  * Dropdown riwayat otomatis saat mengklik field **Customer** dan **Keterangan Pekerjaan** agar tidak perlu mengetik ulang.
* **Pencarian & Filter Terpadu**: Cari berdasarkan nomor design atau customer, serta filter tanggal (*Hari Ini*, *Kemarin*, *Semua Tanggal*, atau tanggal kustom) yang otomatis tersinkronisasi dengan panel laporan.

### 3. 🖼️ Task Detail Page (`/work/:id`) & Lampiran Gambar
* **Halaman Detail Terpisah**: Klik kartu pekerjaan untuk membuka halaman detail guna mengedit data, keterangan pekerjaan, atau catatan internal.
* **Upload Multi-Gambar Lokal**: Mendukung `PNG`, `JPG`, dan `WEBP` (maks. **2 MB** per file) langsung saat tambah task maupun di halaman detail.
* **Tersimpan sebagai Blob di IndexedDB**: Gambar dapat di-preview ukuran penuh, dihapus per item, dan ditampilkan sebagai thumbnail di live preview laporan.

### 4. 🔒 Catatan Internal (Work Notes)
* Setiap pekerjaan memiliki kolom catatan internal (misal: nomor area SO, instruksi cetak, detail revisi).
* **Kerahasiaan Terjamin**: Catatan internal **100% tidak pernah disertakan** ke dalam output teks WhatsApp maupun kartu gambar PNG.

### 5. 📝 Live Daily Report (Teks WhatsApp & Kartu Gambar PNG)
* **Teks WhatsApp Real-Time**:
  ```text
  Rekap laporan, Jumat 13 - 11 - 2026
  08:00 - 10:00
  Nama : Elfrian T. Setiawan
  Divisi : Digital printing
  Bagian : Designer junior

  R-2611219 / KHARISMA / Mengerjakan Produksi Rotary / Selesai
  S-2611220 / ANEKA / Progress
  ```
  * Mendukung prefix kategori **Rotary (`R-`)**, **Sublim (`S-`)**, dan **Digital (`D-`)**.
  * Mendukung **Slot Waktu 24 Jam** opsional, **1-Klik Salin Laporan**, **Kirim ke WhatsApp**, dan arsip **Riwayat Laporan Tersimpan**.
* **Kartu Gambar PNG (Landscape 800px, Tinggi Adaptif)**:
  * Tersedia **3 pilihan tema** di live preview: **Pearl Glass**, **Clean Korporat**, dan **Clean Colorful**.
  * **Preview Ukuran Penuh (PNG)**: Otomatis merender gambar PNG resolusi tinggi (`pixelRatio: 2`) dengan tombol **Copy Gambar** (clipboard), **Download PNG** (`dailylog-report-YYYY-MM-DD.png`), dan **Share WhatsApp** (Web Share API dengan fallback download PNG).

### 6. 🗄️ Work History, Admin Report & Settings
* **Work History (`/history`)**: Arsip lengkap seluruh pekerjaan dengan pencarian, filter status, dan filter rentang tanggal.
* **Admin Report (`/admin-report`)**: Fondasi modul laporan admin (dalam tahap pengembangan menuju *Manual Map Report Management & Generator*).
* **Settings (`/settings`)**: Pengaturan profil karyawan dengan live preview header laporan, serta fitur **Backup & Restore JSON** (mode *Merge* atau *Replace*).

### 7. 🎨 Sistem Desain & Navigasi Topbar
* **Warm Creative Workspace + Hybrid Glass**: Latar krem hangat (`#FAF7F2`) dengan aksen indigo (`#5B4BDB`) & kuning hangat (`#F5C84B`) pada Light Mode, serta Warm Charcoal (`#1C1815` / `#8B7DF5`) pada Dark Mode.
* **Topbar Navigation**: Header sticky horizontal dengan menu `Dashboard`, `Workspace`, `Work History`, `Admin Report`, switch tema Light/Dark, profil pill, dan menu dropdown responsif untuk mobile.

---

## 🛡️ Arsitektur Local-First & Privasi

DailyLog dibangun dengan prinsip **Local-First**:
* Menggunakan **IndexedDB** melalui pustaka **Dexie.js** (`tracerlog_db`).
* **Keamanan Privasi**: Tidak ada data pekerjaan maupun file gambar yang dikirim ke server cloud pihak ketiga.
* **Multi-Pengguna Tanpa Server**: Jika di-deploy ke Vercel atau Netlify, tiap pengguna dapat mengakses aplikasi secara independen dengan data yang tersimpan lokal di browser masing-masing.

---

## 🛠️ Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Framework** | [Vue 3](https://vuejs.org/) (Composition API, `<script setup>`) |
| **Build Tool** | [Vite](https://vitejs.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) |
| **Typography** | Plus Jakarta Sans (`@fontsource-variable/plus-jakarta-sans`) |
| **Database** | IndexedDB via [Dexie.js](https://dexie.org/) |
| **State Management** | [Pinia](https://pinia.vuejs.org/) |
| **Image Export** | [html-to-image](https://github.com/bubkoo/html-to-image) |
| **Date Handling** | [date-fns](https://date-fns.org/) (dengan locale `id`) |
| **Icons** | [Lucide Vue](https://lucide.dev/) |

---

## 🚀 Instalasi & Menjalankan Proyek

### Prasyarat
* [Node.js](https://nodejs.org/) versi 20+ (direkomendasikan v24 LTS)
* Package manager: `pnpm`

### Langkah Menjalankan:
```bash
# 1. Masuk ke direktori aplikasi
cd TracerLog/TracerLog

# 2. Pasang dependensi
pnpm install

# 3. Jalankan server pengembangan lokal
pnpm dev

# 4. Buka di browser
# http://localhost:5173
```

### Build & Verifikasi:
```bash
node --experimental-strip-types scripts/test-validation.ts
pnpm lint
pnpm build
```
File hasil kompilasi siap di-deploy berada di direktori `dist/`.

---

## 📖 Alur Kerja Harian (Workflow)

1. **Awal Penggunaan**: Buka **Settings**, sesuaikan Nama Lengkap, Divisi, dan Bagian/Posisi.
2. **Input Pekerjaan**: Buka **Workspace**, klik **Tambah Pekerjaan** (pilih kategori `R`/`S`/`D`, isi nomor design, customer, keterangan opsional, catatan internal, dan lampiran gambar jika ada). Gunakan **Simpan & Tambah Lagi** untuk input banyak task sekaligus.
3. **Update Progress**: Geser kartu dari kolom `PROGRESS` ke `SELESAI`, atau klik tombol **Tandai Selesai** langsung pada kartu.
4. **Kirim Laporan**: Pada panel **Daily Report** di sisi kanan Workspace, klik **Salin Laporan** untuk teks WhatsApp, atau buka tab **Kartu Gambar** untuk memilih tema lalu **Copy Gambar** / **Download PNG** / **Share WhatsApp**.

---

## 📄 Lisensi & Pembuat

Dibuat untuk kebutuhan operasional harian Design Tracer.
Dikembangkan secara lokal, cepat, dan efisien.
