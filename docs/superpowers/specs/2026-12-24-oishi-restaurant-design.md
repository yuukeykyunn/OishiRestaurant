# Design Document: Oishi Japanese Restaurant Website

**Date:** 2026-12-24  
**Author:** Antigravity / Rizky  
**Target Project:** Oishi Restaurant (Tugas Sekolah SMK RPL / Website Restoran Jepang)  
**Status:** In Review  

---

## 1. Intent & The Why

Oishi Restaurant adalah konsep restoran Jepang fiktif berlatar di Indonesia, bermula dari proyek tugas sekolah kejuruan (SMK) yang bercita-cita menyajikan pengalaman kuliner otentik bernuansa tradisional dengan kenyamanan teknologi modern. 

Tujuan website ini adalah menghadirkan ketenangan dan kehangatan tradisi Jepang (berakar pada konsep *ma* / ruang kosong yang disengaja, kayu alami, kertas washi) sejak detik pertama pengunjung tiba di situs, sembari menyediakan alur transaksi yang sangat efisien dan mudah:
- Mempelajari menu lengkap dan kehalalan bahan makanan.
- Melakukan reservasi meja makan tanpa repot.
- Memesan makanan secara pesan antar (*delivery*) dengan ongkir transparan dan pembayaran digital.
- Membantu wisatawan/tamu berbahasa asing dengan dukungan dwi-bahasa (Indonesia & Inggris).
- Menyediakan panel admin bagi staf untuk memantau pesanan, reservasi, stok menu, dan kuota meja secara real-time.
- **Penyimpanan Data Terpusat di Local MySQL / phpMyAdmin**: Memudahkan penilaian proyek, pengawasan data tabel, dan pembelajaran arsitektur database relasional siswa.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
1. **Atmosfer Tradisional Otentik**: Menampilkan transisi tirai *noren* pembuka (≤ 1.5 detik & dapat dilewati), palet warna alami (*washi, sumi, nila, vermilion*), partisi *shoji*, motif halus *seigaiha/asanoha*, dan tipografi Jepang yang terkurasi.
2. **Koneksi Database MySQL XAMPP**: Semua data tersimpan di MySQL database `oishi_restaurant` (port 3306, user `root`) dan dapat diperiksa/dimodifikasi langsung melalui antarmuka **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. **Pemesanan & Reservasi Tanpa Hambatan (Guest Checkout)**: Pelanggan tidak dipaksa membuat akun untuk reservasi maupun pesan antar.
4. **Dukungan Dwi-Bahasa (Bilingual ID & EN)**: Seluruh konten utama (navigasi, teks, menu, status, formulir) dapat beralih antara Bahasa Indonesia dan Bahasa Inggris secara instan di setiap halaman.
5. **Panel Admin Fungsional**: Pengelolaan menu & toggle ketersediaan stok (*sold out*), manajemen reservasi meja dengan kuota per jam, pelacakan alur status pesanan antar, serta kendali operasional (jeda pesan antar & jam buka).
6. **Mobile-First & Aksesibilitas Tinggi**: Tata letak sempurna pada layar ponsel (mulai 360 px) dengan *floating sticky bar* CTA (Reservasi & Pesan Antar), waktu muat cepat (≤ 2.5 detik), serta kepatuhan standar WCAG 2.2 AA (termasuk dukungan `prefers-reduced-motion`).

### Non-Goals
- Tidak mengintegrasikan API pihak ketiga payment gateway nyata berkartu kredit dengan settlement bank asli (menggunakan alur simulasi QRIS, E-Wallet, dan Kartu yang menyimpan status transaksi langsung di database).
- Tidak menggunakan pengiriman armada ojek online komersial eksternal (pengantaran dikelola mandiri oleh pihak restoran sesuai spesifikasi PRD).
- Tidak mengimplementasikan sistem poin/keanggotaan (*loyalty points*) pada rilis fase pertama (sesuai prioritas PRD: "Nanti").

### Anti-Goals
- **Anti Gaya Anime / Cyberpunk / Neon**: Menolak estetika modern pop, warna mencolok neon, font komik, atau animasi berlebihan yang merusak suasana tenang rumah makan tradisional.
- **Anti Desakralisasi Simbol Keagamaan**: Menolak penggunaan gerbang *torii* atau ornamen suil Shinto/Buddha sebagai hiasan grafis sembarangan.
- **Anti Menu Non-Halal**: Menolak menampilkan babi, mirin beralkohol tinggi, atau sake yang bertentangan dengan komitmen profil resto halal di PRD.

---

## 3. Constraints & Design Guidelines

### Visual & Cultural Constraints
- **Palet Warna**:
  - Putih Kertas Washi: `#F4EFE4` (latar belakang utama)
  - Hitam Tinta Sumi: `#1F1B18` (teks utama dan aksen struktural)
  - Biru Nila (*Indigo*): `#223A5E` (aksen noren, header, dan elemen sekunder)
  - Merah Vermilion (*Shu-iro*): `#B7412E` (khusus tombol aksi utama / CTA)
  - Emas Tradisional (*Kogane*): `#C5A059` (aksen halus bintang/penghargaan/garis shoji)
- **Tipografi**:
  - Headings / Judul: `Shippori Mincho` (font serif tradisional Jepang & Latin)
  - Body Text: `Zen Kaku Gothic New` / `Inter` / Sans-serif geometris rapi untuk kenyamanan baca.
- **Tekstur & Elemen**:
  - Garis kisi partisi pintu geser (*shoji*).
  - Motif ombak tradisional (*seigaiha*) dan pola daun rami (*asanoha*) dengan opasitas sangat halus (3-5%).
  - Teks kanji/hiragana selalu didampingi oleh romaji dan terjemahan bahasa Indonesia/Inggris.

### Technical & Environmental Constraints
- **Platform**: macOS dengan Node.js v26 dan XAMPP (Apache + MySQL/MariaDB pada port 3306).
- **Database Server**: MySQL localhost:3306 (user `root`, tanpa password) via unix socket / TCP.
- **Database Management Tool**: phpMyAdmin aktif di `http://localhost/phpmyadmin/`.

---

## 4. Approaches Considered

### Approach 1: Next.js (App Router + Tailwind CSS) + Direct MySQL Connection (`mysql2`) — **TERPILIH**
- **Deskripsi**: Website aplikasi web modern yang dibangun dengan Next.js App Router (TypeScript), memanfaatkan Server Components dan Route Handlers yang terhubung langsung ke MySQL XAMPP lewat pool koneksi `mysql2`.
- **Kelebihan**:
  - Memenuhi seluruh standar estetika PRD: animasi noren terintegrasi, transisi shoji halus, performa kilat, dan i18n interaktif tanpa me-refresh halaman.
  - Komponen keranjang belanja (*cart drawer*) dan pemilihan kursi reservasi sangat mulus.
  - Seluruh data tetap tersimpan 100% di tabel MySQL lokal, dapat dilihat dan diuji langsung lewat phpMyAdmin.
- **Kekurangan**: Membutuhkan eksekusi `npm run dev` pada port 3000 saat pengembangan.

### Approach 2: PHP Native + Tailwind CSS di `htdocs` XAMPP
- **Deskripsi**: Kode PHP prosedural konvensional yang ditempatkan langsung di direktori `/Applications/XAMPP/xamppfiles/htdocs/OishiRestaurant`.
- **Kelebihan**: Sangat lekat dengan kebiasaan tugas SMK RPL standar, dijalankan langsung lewat browser `localhost/OishiRestaurant`.
- **Kekurangan**: Membangun SPA / interaktivitas canggih (seperti keranjang geser, transisi tirai noren, toggle bahasa seketika, dan pelacak status live) membutuhkan banyak skrip JavaScript manual (*vanilla*) atau library tambahan yang terpecah-pecah.

**Keputusan Pengguna**: Menggunakan **Approach 1 (Next.js + Tailwind CSS + MySQL XAMPP)**.

---

## 5. System Architecture & Database Schema

### Database Name: `oishi_restaurant`

```sql
-- 1. Categories
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(50) NOT NULL UNIQUE,
  name_id VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  sort_order INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Menus
CREATE TABLE menus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  name_id VARCHAR(150) NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  name_jp VARCHAR(150) NOT NULL,
  name_romaji VARCHAR(150) NOT NULL,
  description_id TEXT,
  description_en TEXT,
  price DECIMAL(10,2) NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  is_halal BOOLEAN DEFAULT TRUE,
  is_vegetarian BOOLEAN DEFAULT FALSE,
  is_spicy BOOLEAN DEFAULT FALSE,
  allergens JSON,
  is_available BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Reservations
CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  customer_name VARCHAR(100) NOT NULL,
  customer_email VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  guest_count INT NOT NULL,
  table_preference VARCHAR(50) DEFAULT 'standard', -- 'standard', 'tatami', 'counter'
  notes TEXT,
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Orders (Delivery)
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(30) NOT NULL UNIQUE,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  customer_email VARCHAR(100),
  delivery_address TEXT NOT NULL,
  delivery_area VARCHAR(100) NOT NULL,
  delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  subtotal DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('qris', 'ewallet', 'card', 'cash') NOT NULL DEFAULT 'qris',
  payment_status ENUM('pending', 'paid', 'failed') NOT NULL DEFAULT 'paid',
  order_status ENUM('received', 'preparing', 'on_delivery', 'delivered', 'cancelled') NOT NULL DEFAULT 'received',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Order Items
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_id INT NOT NULL,
  menu_name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menus(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Restaurant Settings
CREATE TABLE restaurant_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(50) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 6. Page Structures & User Flow

### 1. Beranda (`/`)
- **Noren Overlay**: Komponen pembuka tirai kain biru nila dengan logo Oishi; terbelah halus ke kiri dan kanan (1.2 detik). Tombol "Lewati / Skip" disediakan di pojok kanan atas.
- **Hero Banner**: Foto kehangatan interior kayu dan tatami, tipografi Shippori Mincho: *"Oishi Restaurant — Kehangatan Tradisi dalam Setiap Hidangan"*, tombol CTA: `Lihat Menu` & `Reservasi Meja`.
- **Hidangan Unggulan (*Featured Dishes*)**: Carousel / Grid 4 menu utama (misal: *Oishi Shoyu Ramen, Salmon Aburi Roll, Wagyu Yakiniku Don, Matcha Dorayaki*).
- **Kisah Restoran (*Our Story*)**: Penuturan kisah fiksi inspiratif dari tugas SMK yang menjadi restoran nyata, filosofi *Irasshaimase* dan *Ma*.
- **Galeri Suasana**: Grid foto interior washi, lentera kertas, meja kayu, dan kesibukan koki.
- **Informasi Operasional & Peta**: Jam buka real-time (indikator hijau "Buka Sekarang" / merah "Tutup"), kontak WhatsApp, alamat, dan embed peta interaktif.
- **Sticky Footer Bar (Mobile Viewport < 768px)**: Dua tombol permanen di bawah layar: *Reservasi* dan *Pesan Antar*.

### 2. Halaman Menu Digital (`/menu`)
- **Filter Kategori Sticky**: Tab kategori (*Ramen, Sushi & Sashimi, Donburi, Side Dishes, Desserts, Minuman*).
- **Dietary Filter & Search**: Kotak pencarian menu + badge filter: *Halal Certified, Vegetarian, Pedas, Bebas Alergen Kacang/Seafood*.
- **Kartu Menu**: Foto hidangan, nama dalam Kanji + Romaji + Terjemahan, harga (format Rupiah), tombol tambah ke keranjang, dan modal detail bahan.

### 3. Halaman Reservasi Meja (`/reservasi`)
- **Langkah 1**: Pilih tanggal dan jam (slot per jam: 11:00 - 21:00), dengan indikator sisa kuota meja real-time.
- **Langkah 2**: Jumlah tamu (1-10 orang), pilihan area meja (*Meja Reguler, Ruang Tatami Tradisional, Counter Bar Koki*).
- **Langkah 3**: Data pemesan (Nama, No. WhatsApp, Email, Catatan Alergi/Khusus).
- **Konfirmasi**: Mendapatkan Kode Reservasi unik (mis. `OISHI-RES-8821`), tautan otomatis kirim pesan WhatsApp konfirmasi, dan tautan cek status/pembatalan reservasi.

### 4. Halaman Pesan Antar & Checkout (`/pesan-antar`)
- **Keranjang Belanja (*Slide-over Cart*)**: Ringkasan pesanan, edit kuantitas, catatan per item.
- **Formulir Pengantaran**: Nama, telepon, alamat pengantaran lengkap, dan pemilihan zona radius/area antar (dengan kalkulasi ongkir otomatis).
- **Simulasi Pembayaran**:
  - Opsi: QRIS (menampilkan QR Code realistis dengan countdown), E-Wallet (GoPay/OVO/ShopeePay), dan Kartu Debit/Kredit.
  - Tombol simulasi bayar instan untuk keperluan demo.
- **Pelacak Status Pesanan (`/pesan-antar/status/[orderNumber]`)**:
  - Langkah progresif: *Pesanan Diterima* → *Sedang Dimasak* → *Dalam Pengantaran* → *Tiba di Tujuan*.

### 5. Panel Admin (`/admin`)
- Proteksi akses sederhana (PIN / sandi staf).
- **Tab 1 - Pesanan Antar**: Melihat daftar pesanan real-time, mengubah status pesanan (*Received → Preparing → On Delivery → Delivered*), dan tombol darurat jeda pesan antar jika resto sedang ramai.
- **Tab 2 - Reservasi**: Melihat daftar reservasi hari ini & mendatang, filter tanggal, tombol verifikasi kedatangan atau pembatalan.
- **Tab 3 - Manajemen Menu**: Mengubah harga, nama, deskripsi, mengunggah/mengganti URL gambar, dan toggle instan *Tersedia / Habis (Sold Out)*.
- **Tab 4 - Pengaturan Resto**: Jam operasional buka-tutup dan kapasitas maksimal reservasi per jam.

---

## 7. Technical Clarifications & Builder Decisions (Post-Review)

Berdasarkan hasil tinjauan teknis (*technical builder review*), ketetapan implementasi telah diputuskan secara definitif:

1. **Model Kapasitas Reservasi**:
   - Dihitung berdasarkan **akumulasi total tamu** (`SUM(guest_count)`) untuk slot jam terkait (default: maksimal 30 kursi per slot jam). Slot jam yang telah mencapai kapasitas akan ditandai otomatis sebagai *Penuh (Full)*.
2. **Kalkulasi Ongkos Kirim & Zona Antar**:
   - Menggunakan sistem **Zona Layanan Tetap** (*Predefined Zones*) yang mandiri tanpa ketergantungan API pihak ketiga berbayar:
     - *Zona 1 (Radius < 3 km)*: Rp 10.000
     - *Zona 2 (Radius 3 - 6 km)*: Rp 18.000
     - *Zona 3 (Radius 6 - 10 km)*: Rp 25.000
   - Tarif dan zona dapat disesuaikan melalui tabel `restaurant_settings`.
3. **Siklus Transaksi Pesanan & Simulasi Pembayaran**:
   - Pesanan disimpan secara atomik ke tabel `orders` dan `order_items` saat pengguna menyelesaikan simulasi pembayaran (misal: scan simulasi QRIS atau klik 'Konfirmasi Bayar'), menjaga tabel phpMyAdmin tetap bersih dari data pesanan terbengkalai (*abandoned ghost records*).
4. **Sinkronisasi Pembaruan Real-Time**:
   - Menggunakan polling berkala ringan (interval 5–8 detik via SWR / fetch interval) pada halaman pemantauan Admin dan pelacak status pesanan (`/pesan-antar/status/[orderNumber]`), menjaga kompatibilitas murni dengan Next.js App Router dan koneksi database MySQL lokal.
5. **Mekanisme Konfirmasi WhatsApp**:
   - Menggunakan deep-link standar `https://wa.me/{nomor}?text={pesan_otomatis}` yang telah diformat rapi (Kode Reservasi, Nama, Tanggal, Jam, Jumlah Tamu). Tidak memerlukan biaya gateway pihak ketiga dan langsung membuka aplikasi WhatsApp pengguna.
6. **Perilaku Jam Operasional & Jeda Pesanan**:
   - **Reservasi**: Dapat dilakukan kapan saja 24/7 untuk tanggal & jam operasional masa depan.
   - **Pesan Antar**: Jika admin mengaktifkan tombol *Jeda Pesan Antar* atau di luar jam operasional, sistem menampilkan banner informatif dan mengunci tombol checkout.

---

## 8. What's Left to the Builder

Pekerjaan implementasi detail diserahkan kepada builder teknis:
1. Pembuatan skrip SQL migrasi dan seeder awal (`scripts/init-db.js`) yang langsung membuat database `oishi_restaurant` dan mengisi data awal yang kaya di MySQL XAMPP.
2. Konfigurasi Next.js 15, Tailwind CSS, Lucide Icons, dan paket konektor `mysql2`.
3. Implementasi dictionary dwi-bahasa (ID & EN) pada file kamus JSON yang modular.
4. Penyediaan aset gambar hidangan dan interior Jepang yang berlisensi bebas (*high resolution unsplash/pexel culinary*).
5. Pengujian menyeluruh pada berbagai ukuran viewport (khususnya 360px) serta verifikasi bahwa tabel terisi dengan sempurna di phpMyAdmin.

