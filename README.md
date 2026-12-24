# Oishi Restaurant (美味しい) — Restoran Jepang Tradisional Halal

Website resmi dan sistem manajemen restoran Jepang tradisional **Oishi Restaurant (美味しい)**. Dibangun dengan Next.js 15, TypeScript, Tailwind CSS, dan terhubung langsung ke basis data lokal MySQL XAMPP (`oishi_restaurant`) sehingga seluruh data pesanan, reservasi, stok menu, dan riwayat pelanggan dapat dipantau langsung secara visual melalui **phpMyAdmin**.

---

## 🌸 Filosofi Desain & Karakteristik Tradisional Jepang

Sesuai spesifikasi dan PRD restoran:
- **Konsep *Ma* (間)**: Ruang hening, lapang, dan tata letak minimalis yang disengaja agar pengunjung dapat menikmati pengalaman bersantap tanpa rasa sesak.
- **Palet Warna Tradisional**:
  - *Washi* (`#F4EFE4`): Kertas beras tradisional Jepang bertekstur lembut sebagai latar belakang.
  - *Hitam Sumi* (`#1F1B18`): Tinta kaligrafi hitam hangat untuk tipografi utama.
  - *Biru Nila* (`#223A5E`): Warna kain pewarna indigo alami untuk aksen dan tombol reservasi.
  - *Merah Vermilion / Shu-iro* (`#B7412E`): Warna gerbang pernis kayu untuk tombol aksi utama (*Pesan Antar*).
  - *Aksen Emas / Kogane* (`#C5A059`): Kehangatan lampion kertas dan ornamen kayu.
- **Tipografi Tradisional**: Font klasik *Shippori Mincho* untuk judul kanji/romaji dan *Zen Kaku Gothic New* untuk teks kenyamanan membaca.
- **Tirai Noren Pembuka**: Animasi entrance curtain interaktif khas kedai Jepang saat pertama kali membuka halaman (dapat dilewati / *skip* dan tersimpan di sesi).
- **100% Halal Certified**: Seluruh bahan makanan bebas daging babi, mirin beralkohol, dan sake, tanpa ornamen anime/pop kultur modern maupun simbol torii keagamaan.

---

## 🍱 Fitur Utama Aplikasi

1. **Beranda Interaktif (`/`)**:
   - Hero banner dengan tagline budaya dan badge jaminan halal.
   - Pilihan Hidangan Unggulan Koki (*Chef's Specials*).
   - Cerita Resto (*Our Story*): Kisah berdirinya Oishi yang berakar dari tugas sekolah SMK RPL.
   - Galeri Atmosfer Tradisional.
   - Indikator Status Buka/Tutup Toko (*Live Store Status*) berbasis jam operasional riil.
   - Peta Lokasi Google Maps & Tautan Langsung Chat WhatsApp.

2. **Menu Digital Dwi-Bahasa (`/menu`)**:
   - Pilihan bahasa instan (Bahasa Indonesia `ID` / English `EN`).
   - Filter Kategori Tabs (*Semua, Ramen, Sushi, Donburi, Side Dishes, Desserts, Drinks*).
   - Pencarian Instan real-time (mendukung nama Indonesia, English, Romaji, dan Kanji).
   - Toggle Filter Diet (*Vegetarian* & *Pedas / Karakuchi*).
   - Modal Detail Hidangan dengan foto resolusi tinggi, informasi alergen, dan catatan kustom.

3. **Reservasi Meja Makan Mandiri (`/reservasi`)**:
   - **Buat Reservasi Baru (Wizard 3 Langkah)**:
     - Langkah 1: Pemilihan Tanggal & Slot Jam (11:00 — 20:00 WIB) dengan indikator kuota real-time (*Tersedia, Sisa Sedikit, Penuh*).
     - Langkah 2: Pemilihan Jumlah Tamu (1–10 Orang) dan Area Meja (*Meja Kayu Reguler, Ruang Tatami Lesehan, Counter Bar*).
     - Langkah 3: Formulir Identitas Pemesan (Nama, No. WhatsApp, Email, Catatan Alergi).
     - Layar Sukses: Kode Booking Unik (contoh: `OISHI-RES-20261230-1234`) dan tombol **"Kirim Konfirmasi ke WhatsApp Restoran"** (`wa.me`) dengan format pesan rapi.
   - **Tab Cek & Pembatalan Mandiri**: Tamu dapat memasukkan kode reservasi untuk melihat detail kedatangan atau membatalkan reservasi meja mereka.

4. **Pesan Antar Makanan (`/pesan-antar`) & Keranjang Belanja**:
   - Keranjang Belanja Mengambang (*Persistent Slide-over Cart Drawer*).
   - Guest Checkout (dapat memesan tanpa wajib login / registrasi akun).
   - **Kalkulasi Ongkos Kirim 3 Zona Tetap**:
     - *Zona 1* (< 3 km): Rp 10.000
     - *Zona 2* (3 — 6 km): Rp 18.000
     - *Zona 3* (6 — 10 km): Rp 25.000
   - **Simulasi Pembayaran Interaktif**: Modal QRIS nasional dengan hitung mundur waktu 15 menit, opsi Transfer VA, dan Bayar di Tempat (COD).
   - **Pelacak Status Pesanan Real-Time (`/pesan-antar/status/[orderNumber]`)**:
     - Live stepper 4 tahap: *Pesanan Diterima (注文受領)* ➔ *Sedang Dimasak (調理中)* ➔ *Dalam Pengantaran (配達中)* ➔ *Tiba di Tujuan (配達完了)*.
     - Polling berkala setiap 5 detik yang merefleksikan perubahan status dari dapur staf secara langsung.

5. **Panel Manajemen Staf Restoran (`/admin`)**:
   - Dilindungi PIN barrier (PIN default: `admin123`).
   - **Emergency Delivery Pause**: Tombol darurat sakelar *"Jeda Pesan Antar / Buka Pesan Antar"* saat restoran jam sibuk atau cuaca hujan lebat.
   - **Tab Pesanan Antar**: Pemantauan pesanan baru dan pengubahan status pesanan (*received*, *preparing*, *on_delivery*, *delivered*).
   - **Tab Reservasi Meja**: Daftar reservasi, jumlah tamu, opsi tandai hadir (*completed*) atau batalkan (*cancelled*).
   - **Tab Stok Menu**: Switch ketersediaan menu instan (*Tersedia / Habis Sold Out*) dan editor harga.
   - **Tab Pengaturan**: Formulir pengubahan jam buka, kapasitas per jam, dan kontak WhatsApp.

6. **Desain Mobile-First 360 px**:
   - Tampilan responsif optimal diuji pada layar ponsel 360 px.
   - *Sticky bottom bar* di perangkat mobile untuk akses cepat tombol Reservasi dan Pesan Antar.

---

## 🛠️ Arsitektur & Teknologi

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide React, Framer Motion.
- **Backend / API**: Next.js Route Handlers (`src/app/api/*`).
- **Database**: Local MySQL 8.x / MariaDB (XAMPP Port 3306) via `mysql2/promise` connection pool singleton.
- **State & Storage**: React Context API (`LanguageContext`, `CartContext`), `localStorage`, `sessionStorage`.

---

## 🚀 Panduan Menjalankan Proyek

### Prasyarat
1. Node.js versi 18 ke atas (`node -v`).
2. XAMPP (pastikan modul **MySQL** dalam status running pada port default 3306).

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Inisialisasi & Seeder Basis Data MySQL
Jalankan skrip inisialisasi basis data untuk membuat database `oishi_restaurant`, 6 tabel relasional, serta data awal kategori, menu halal, pengaturan restoran, dan contoh transaksi:
```bash
node scripts/init-db.mjs
```

### 3. Menjalankan Server Pengembangan
```bash
npm run dev
```
Buka peramban (browser) di: **[http://localhost:3000](http://localhost:3000)**.

### 4. Membangun untuk Produksi
```bash
npm run build
npm run start
```

---

## 🔍 Cara Memantau Basis Data di phpMyAdmin

Data transaksi website ini tersimpan secara nyata di basis data lokal MySQL XAMPP Anda. Untuk melihat tabel secara visual:

1. Buka browser dan kunjungi: **[http://localhost/phpmyadmin/](http://localhost/phpmyadmin/)**
2. Pada panel sebelah kiri, pilih database **`oishi_restaurant`**.
3. Anda akan melihat 6 tabel utama:
   - **`categories`**: Daftar kategori menu (Ramen, Sushi, Donburi, Side Dishes, Desserts, Drinks).
   - **`menus`**: Seluruh data menu hidangan, harga, nama Jepang/Romaji, status ketersediaan (*is_available*), dan alergen.
   - **`reservations`**: Data reservasi meja tamu (kode booking, tanggal, jam, kuota tamu, area meja, status).
   - **`orders`**: Data transaksi pemesanan pesan antar (nomor order, nama, alamat, zona, total, status pesanan).
   - **`order_items`**: Rincian item hidangan yang dibeli pada setiap pesanan antar.
   - **`restaurant_settings`**: Konfigurasi global (jam operasional, kapasitas kuota reservasi, toggle jeda pesan antar, nomor WhatsApp).

---

## 🔑 Kredensial & Akses Staf Admin

- **URL Dashboard Staf**: [http://localhost:3000/admin](http://localhost:3000/admin)
- **PIN Default**: `admin123` (atau `1234`)

---

## 🧪 Pengujian Terotomatisasi (Test Suite)

Untuk memverifikasi seluruh komponen, endpoint API, aturan bisnis kuota, kalkulasi biaya kirim, dan integritas basis data:

```bash
# Menjalankan seluruh test suite E2E lengkap
node tests/e2e-suite.test.mjs

# Atau menjalankan skrip verifikasi E2E
node scripts/verify-all.mjs
```

---

## 👥 Pengembang

Proyek ini dikembangkan sebagai prototipe website restoran Jepang tradisional otentik berstandar industri dengan arsitektur modern Next.js dan integrasi database MySQL lokal.
