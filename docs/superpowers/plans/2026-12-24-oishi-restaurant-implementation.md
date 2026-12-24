# Oishi Japanese Restaurant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun website restoran Jepang tradisional interaktif "Oishi Restaurant" lengkap dengan reservasi meja, pesan antar (delivery), menu digital dwi-bahasa (ID/EN), animasi noren, panel admin staf, dan penyimpanan data terpusat di MySQL XAMPP lokal (dapat dilihat via phpMyAdmin).

**Architecture:** Next.js App Router (TypeScript) dengan Tailwind CSS untuk antarmuka pengguna responsif bernuansa tradisional Jepang, Route Handlers sebagai API internal yang terhubung langsung ke MySQL XAMPP (`localhost:3306`, user `root`, db `oishi_restaurant`) via connection pool `mysql2/promise`, serta state management lokal untuk keranjang belanja dan preferensi dwi-bahasa.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, Lucide React, Framer Motion, mysql2, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-24-oishi-restaurant-design.md`

## Global Constraints

- Warna tema wajib: Washi `#F4EFE4`, Hitam Sumi `#1F1B18`, Biru Nila `#223A5E`, Merah Vermilion `#B7412E`, Aksen Emas `#C5A059`.
- Tipografi: Headings `Shippori Mincho` (atau font serif Jepang klasik), Body text `Zen Kaku Gothic New` / sans-serif bersih.
- Seluruh teks nama hidangan menyertakan Kanji/Hiragana, Romaji, dan terjemahan bahasa.
- Tidak menggunakan elemen pop neon, anime, cyberpunk, atau simbol kuil/torii keagamaan.
- Seluruh menu halal (bebas babi, mirin beralkohol, sake).
- Database tersimpan di MySQL port 3306 database `oishi_restaurant` tanpa password (user `root`) dan dapat diperiksa via phpMyAdmin `http://localhost/phpmyadmin/`.
- Alur reservasi dan pesan antar dapat diselesaikan tanpa mewajibkan pengguna login (Guest checkout).
- Tampilan harus sempurna dan nyaman digunakan pada lebar layar ponsel 360 px dengan tombol sticky bawah.
- Animasi pembuka tirai noren berdurasi maksimal 1.5 detik, dapat dilewati (skip), dan menghormati `prefers-reduced-motion`.

## Review Focus

- **Input slot jam reservasi saat kuota sudah penuh**: Sistem harus mengunci slot jam tersebut dan menolak pemesanan dari sisi backend jika kuota terlampaui.
- **Pemesanan antar saat resto tutup atau dijeda**: Sistem harus menampilkan banner peringatan dan menonaktifkan checkout saat toggle darurat aktif.
- **Simulasi pembayaran yang dibatalkan**: Database tidak boleh menyimpan pesanan hantu (*ghost orders*) sebelum tombol konfirmasi pembayaran diselesaikan.
- **Kalkulasi ongkos kirim berbasis zona**: Sistem menghitung total (subtotal + ongkir zona) secara akurat di frontend dan divalidasi ulang di backend.
- **Format pesan konfirmasi WhatsApp**: Tautan `wa.me` harus meng-encode karakter khusus (spasi, newline) dengan benar sehingga pesan WhatsApp terbuka rapi di ponsel.

---

### Task 1: Project Scaffolding, Theme Configuration, & Database Initialization

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `next.config.ts`, `.env.local`
- Create: `scripts/init-db.mjs`
- Create: `src/app/globals.css`
- Test: `tests/db-connection.test.mjs`

**Interfaces:**
- Produces: MySQL database `oishi_restaurant` dengan 6 tabel terisi (*seeded*) yang dapat dilihat di phpMyAdmin (`categories`, `menus`, `reservations`, `orders`, `order_items`, `restaurant_settings`).

- [ ] **Step 1: Write the failing test for database connection & schema**

Create `tests/db-connection.test.mjs` to verify connection to MySQL XAMPP, database `oishi_restaurant` existence, table counts, and seeded menu data.
Assert that querying `categories` returns >= 5 rows, `menus` returns >= 15 rows, and `restaurant_settings` returns operational rows.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/db-connection.test.mjs`
Expected: FAIL (database `oishi_restaurant` does not exist or connection fails).

- [ ] **Step 3: Setup Next.js package configuration & Tailwind theme**

Initialize `package.json` with Next.js, React 19, TypeScript, Tailwind CSS, Lucide React, Framer Motion, and `mysql2`.
Configure `tailwind.config.ts` with color tokens:
- `washi`: `#F4EFE4`
- `sumi`: `#1F1B18`
- `nila`: `#223A5E`
- `vermilion`: `#B7412E`
- `kogane`: `#C5A059`
- `shoji`: `#E8E0D0`
Configure `src/app/globals.css` with Google Fonts `Shippori Mincho` & `Zen Kaku Gothic New`.
Create `.env.local` with:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=oishi_restaurant
```

- [ ] **Step 4: Implement `scripts/init-db.mjs` & run database seeding**

Write `scripts/init-db.mjs` to:
1. Connect to MySQL server at `127.0.0.1:3306`.
2. Execute `CREATE DATABASE IF NOT EXISTS oishi_restaurant CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`.
3. Create all 6 tables as specified in the design doc.
4. Seed categories: Ramen (拉麺), Sushi & Sashimi (寿司), Donburi (丼), Side Dishes (一品), Desserts (甘味), Drinks (お飲み物).
5. Seed authentic halal Japanese dishes with realistic prices (in IDR), Kanji names, Romaji, ingredients, allergen tags, and high-res Unsplash Japanese food images.
6. Seed default settings (opening hours 11:00 - 21:00, max table quota 30 guests/hour, WhatsApp number +6281234567890).
Run: `node scripts/init-db.mjs`
Expected: Success message "Database oishi_restaurant initialized and seeded successfully."

- [ ] **Step 5: Run database connection test to verify it passes**

Run: `node tests/db-connection.test.mjs`
Expected: PASS with 6 tables verified and seeded data loaded.

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json tailwind.config.ts postcss.config.mjs next.config.ts .env.local scripts/init-db.mjs src/app/globals.css tests/db-connection.test.mjs
git commit -m "feat: scaffold project, configure theme, and seed MySQL oishi_restaurant database"
```

---

### Task 2: Database Connection Layer & Core API Route Handlers

**Files:**
- Create: `src/lib/db.ts`
- Create: `src/app/api/menus/route.ts`
- Create: `src/app/api/settings/route.ts`
- Create: `src/app/api/reservations/route.ts`
- Create: `src/app/api/reservations/[code]/route.ts`
- Create: `src/app/api/orders/route.ts`
- Create: `src/app/api/orders/[orderNumber]/route.ts`
- Test: `tests/api-routes.test.mjs`

**Interfaces:**
- Consumes: MySQL database `oishi_restaurant`.
- Produces:
  - `getDbPool()` in `src/lib/db.ts`: returns singleton `mysql2/promise` Pool.
  - `GET /api/menus`: returns `{ categories: [...] }` with nested menu items.
  - `GET /api/settings`: returns `{ settings: Record<string, string>, isOpen: boolean }`.
  - `POST /api/reservations`: takes `{ customer_name, customer_email, customer_phone, reservation_date, reservation_time, guest_count, table_preference, notes }`, validates capacity, returns `{ success: true, code, whatsapp_url }`.
  - `GET /api/reservations/[code]`: returns reservation details.
  - `PATCH /api/reservations/[code]`: cancels reservation.
  - `POST /api/orders`: takes `{ customer_name, customer_phone, customer_email, delivery_address, delivery_area, delivery_fee, items, payment_method, notes }`, calculates totals, returns `{ success: true, order_number }`.
  - `GET /api/orders/[orderNumber]`: returns order details and status.

- [ ] **Step 1: Write the failing tests for API handlers**

Create `tests/api-routes.test.mjs` using Node HTTP / Fetch to test:
1. `GET /api/menus` returns 200 with categories and menus.
2. `POST /api/reservations` validates slot capacity and returns code & WhatsApp link.
3. `POST /api/orders` calculates totals, inserts atomic order + order items, and returns order number.
4. Over-capacity reservation returns 400 "Kapasitas penuh".

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/api-routes.test.mjs`
Expected: FAIL (endpoints do not exist).

- [ ] **Step 3: Implement `src/lib/db.ts`**

Create singleton MySQL connection pool using `mysql2/promise` with configuration from environment variables.

- [ ] **Step 4: Implement Route Handlers**

Implement:
- `src/app/api/menus/route.ts`: Fetch categories and active menus, parse allergen JSON.
- `src/app/api/settings/route.ts`: Fetch all settings and compute `isOpen` based on current server time vs `opening_hours`.
- `src/app/api/reservations/route.ts`: Calculate `SUM(guest_count)` for given date & time slot. If `current + new_guests > max_quota`, return 400. Otherwise generate unique code `OISHI-RES-XXXX`, insert, and generate `wa.me` confirmation URL.
- `src/app/api/reservations/[code]/route.ts`: Fetch by code, allow status update to `cancelled`.
- `src/app/api/orders/route.ts`: Check `is_delivery_paused`. Calculate item subtotals and add `delivery_fee`. Generate order number `ORD-YYYYMMDD-XXXX`. Atomically insert into `orders` and `order_items`.
- `src/app/api/orders/[orderNumber]/route.ts`: Fetch order with items.

- [ ] **Step 5: Run tests to verify they pass**

Run Next.js dev server or test runner on port 3000, then:
Run: `node tests/api-routes.test.mjs`
Expected: PASS with all API endpoints verified.

- [ ] **Step 6: Commit**

```bash
git add src/lib/db.ts src/app/api/ tests/api-routes.test.mjs
git commit -m "feat: implement mysql database connection and core api route handlers"
```

---

### Task 3: Shared UI Components, Bilingual Dictionary (i18n), & Layout

**Files:**
- Create: `src/locales/id.json`
- Create: `src/locales/en.json`
- Create: `src/context/LanguageContext.tsx`
- Create: `src/components/layout/Navbar.tsx`
- Create: `src/components/layout/Footer.tsx`
- Create: `src/components/layout/MobileStickyBar.tsx`
- Create: `src/components/ui/NorenCurtain.tsx`
- Create: `src/app/layout.tsx`
- Test: `tests/i18n.test.mjs`

**Interfaces:**
- Consumes: None.
- Produces:
  - `useLanguage()`: provides `{ lang, setLang, t(key) }`.
  - `<Navbar />`: Responsive navigation with logo, links, language switcher, cart counter button.
  - `<Footer />`: Traditional styled footer with hours, location, WhatsApp.
  - `<MobileStickyBar />`: Fixed bottom action bar on mobile viewports (<768px).
  - `<NorenCurtain />`: Entrance animation curtain with skip button and `prefers-reduced-motion` support.

- [ ] **Step 1: Write the failing test for i18n dictionaries**

Create `tests/i18n.test.mjs` to verify:
1. Both `id.json` and `en.json` have identical key structures.
2. Translations exist for navigation, hero, reservation, delivery, menu, and admin terms.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/i18n.test.mjs`
Expected: FAIL (files missing).

- [ ] **Step 3: Implement dictionaries & LanguageContext**

Write `src/locales/id.json` and `src/locales/en.json` with complete translations for every section of the website.
Implement `src/context/LanguageContext.tsx` with default `'id'`, localStorage persistence, and `t(key)` helper.

- [ ] **Step 4: Implement layout components**

- Implement `src/components/layout/Navbar.tsx`: Washi paper texture background, sumi text, nila blue accents, language toggle (ID | EN), links to Menu, Reservasi, Pesan Antar, Cerita, Lokasi, and Cart drawer trigger.
- Implement `src/components/layout/Footer.tsx`: Shoji pattern border, restaurant story excerpt, opening hours, contact details, copyright.
- Implement `src/components/layout/MobileStickyBar.tsx`: Visible only on mobile (<768px) with two distinct buttons: "Reservasi Meja" (nila) and "Pesan Antar" (vermilion).
- Implement `src/components/ui/NorenCurtain.tsx`: Blue noren split curtain overlay that animates open (1.2s), with "Lewati / Skip" button, storing `sessionStorage.getItem('noren_seen')` so it only triggers on initial arrival.
- Implement `src/app/layout.tsx` wrapping all children in `LanguageProvider` and including Navbar, Footer, MobileStickyBar, and NorenCurtain.

- [ ] **Step 5: Run i18n test to verify it passes**

Run: `node tests/i18n.test.mjs`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/locales/ src/context/LanguageContext.tsx src/components/layout/ src/components/ui/NorenCurtain.tsx src/app/layout.tsx tests/i18n.test.mjs
git commit -m "feat: add bilingual i18n, traditional layout components, and noren curtain"
```

---

### Task 4: Homepage (`/`) — Hero, Featured Dishes, Story, Ambiance, & Status

**Files:**
- Create: `src/components/home/HeroSection.tsx`
- Create: `src/components/home/FeaturedSection.tsx`
- Create: `src/components/home/StorySection.tsx`
- Create: `src/components/home/GallerySection.tsx`
- Create: `src/components/home/LocationSection.tsx`
- Create: `src/app/page.tsx`
- Test: `tests/homepage.test.mjs`

**Interfaces:**
- Consumes: `/api/menus`, `/api/settings`, `useLanguage()`.
- Produces: Homepage `/` displaying all 5 required PRD sections.

- [ ] **Step 1: Write test for homepage data & status logic**

Create `tests/homepage.test.mjs` to test:
1. Opening hours parsing correctly determines open/closed status for given timestamps.
2. Featured dishes query filters items with `is_featured = 1`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/homepage.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement Homepage Components**

- `HeroSection.tsx`: Headline in Shippori Mincho ("Oishi Restaurant — Kehangatan Tradisi dalam Setiap Hidangan"), warm ambient imagery, primary CTA "Lihat Menu" & secondary CTA "Reservasi Meja".
- `FeaturedSection.tsx`: Showcase 4-6 signature dishes (Shoyu Ramen, Salmon Aburi Roll, Wagyu Yakiniku Don, Matcha Dorayaki) with Kanji, Romaji, Price, and direct add-to-cart.
- `StorySection.tsx`: The heartwarming story from the PRD (started as high school SMK task, experimented with broth and sushi, grew into a real restaurant with washi paper and shoji screens).
- `GallerySection.tsx`: Curated warm photography of interior, ceramic bowls, ramen steam, and chef crafting sushi.
- `LocationSection.tsx`: Interactive Open/Closed status badge, operating hours schedule (11:00 - 21:00), address, embedded Google Maps iframe or custom map card, and WhatsApp direct contact button.
- Assemble all in `src/app/page.tsx`.

- [ ] **Step 4: Run homepage test to verify it passes**

Run: `node tests/homepage.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/home/ src/app/page.tsx tests/homepage.test.mjs
git commit -m "feat: implement homepage with hero, featured dishes, story, gallery, and live status"
```

---

### Task 5: Digital Menu Page (`/menu`) & Interactive Cart Drawer

**Files:**
- Create: `src/context/CartContext.tsx`
- Create: `src/components/cart/CartDrawer.tsx`
- Create: `src/components/menu/MenuCard.tsx`
- Create: `src/components/menu/MenuModal.tsx`
- Create: `src/app/menu/page.tsx`
- Test: `tests/cart.test.mjs`

**Interfaces:**
- Consumes: `/api/menus`, `useLanguage()`.
- Produces:
  - `useCart()`: `{ items, addItem, removeItem, updateQuantity, clearCart, subtotal, itemCount }`.
  - `<CartDrawer />`: Slide-over drawer with item summary, quantity controls, and checkout button.
  - `/menu`: Complete digital catalog with category tabs, search, dietary badges (Halal, Vegetarian, Spicy, Allergens), and detail modal.

- [ ] **Step 1: Write the failing test for cart logic**

Create `tests/cart.test.mjs` to test:
1. Adding items increases count and calculates subtotal.
2. Updating quantity modifies subtotal accurately.
3. Removing items updates cart state.
4. Total price calculation matches item prices * quantities.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/cart.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement CartContext & CartDrawer**

Implement `src/context/CartContext.tsx` with `localStorage` persistence.
Implement `src/components/cart/CartDrawer.tsx` with smooth slide-over transition, list of cart items, quantity increment/decrement, notes per item, subtotal display, and "Lanjut ke Pesan Antar" button navigating to `/pesan-antar`.

- [ ] **Step 4: Implement Menu Components & Page**

- `MenuModal.tsx`: Popup displaying high-res dish photo, Kanji + Romaji name, full ingredients description, Halal badge, spicy level indicator, and allergen warnings.
- `MenuCard.tsx`: Dish card with image, price in IDR format (`Rp XX.XXX`), tags, "Tambah" button (or "Habis / Sold Out" badge if unavailable), and click-to-open modal.
- `src/app/menu/page.tsx`: Sticky horizontal category filter bar (*Semua, Ramen, Sushi, Donburi, Side Dishes, Desserts, Drinks*), instant search input, dietary toggle filters (*Vegetarian, Pedas*), and responsive grid of `MenuCard`s.

- [ ] **Step 5: Run cart tests to verify they pass**

Run: `node tests/cart.test.mjs`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/context/CartContext.tsx src/components/cart/ src/components/menu/ src/app/menu/ tests/cart.test.mjs
git commit -m "feat: implement digital menu page with dietary filters and persistent cart drawer"
```

---

### Task 6: Table Reservation Flow (`/reservasi`)

**Files:**
- Create: `src/components/reservation/ReservationWizard.tsx`
- Create: `src/components/reservation/ReservationLookup.tsx`
- Create: `src/app/reservasi/page.tsx`
- Test: `tests/reservation-flow.test.mjs`

**Interfaces:**
- Consumes: `/api/reservations`, `/api/settings`, `useLanguage()`.
- Produces: `/reservasi` with booking wizard, capacity quota validation, WhatsApp confirmation link generator, and reservation lookup/cancellation tab.

- [ ] **Step 1: Write the failing test for reservation validation**

Create `tests/reservation-flow.test.mjs` to test:
1. Form validation: date must be today or in future, guest count between 1 and 10, valid phone number.
2. WhatsApp confirmation URL correctly generated with encoded booking parameters.
3. Cancellation API updates status to `cancelled`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/reservation-flow.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement Reservation Components & Page**

- `ReservationWizard.tsx`:
  - Step 1: Date picker & hourly time slots (11:00, 12:00, ..., 20:00). Shows real-time badge for each slot (*Tersedia* / *Hampir Penuh* / *Penuh*).
  - Step 2: Guest count selector (1–10 orang) and Seating preference cards: *Meja Reguler* (standar kayu), *Ruang Tatami* (lesehan tradisional Jepang dengan tikar tatami), *Counter Bar* (depan koki).
  - Step 3: Contact information (Nama Pemesan, Nomor WhatsApp, Email, Catatan Khusus/Alergi).
  - Confirmation Screen: Success checkmark, Booking Code (e.g. `OISHI-RES-4921`), details summary, and a prominent green button "Kirim Konfirmasi ke WhatsApp Restoran" using `https://wa.me/{phone}?text=...`.
- `ReservationLookup.tsx`: Tab to enter booking code, view booking details, and request cancellation.
- Assemble both tabs into `src/app/reservasi/page.tsx`.

- [ ] **Step 4: Run reservation test to verify it passes**

Run: `node tests/reservation-flow.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/reservation/ src/app/reservasi/ tests/reservation-flow.test.mjs
git commit -m "feat: implement table reservation wizard with seat quota and whatsapp confirmation"
```

---

### Task 7: Online Delivery & Payment Simulation Flow (`/pesan-antar`)

**Files:**
- Create: `src/components/delivery/CheckoutForm.tsx`
- Create: `src/components/delivery/PaymentModal.tsx`
- Create: `src/app/pesan-antar/page.tsx`
- Create: `src/app/pesan-antar/status/[orderNumber]/page.tsx`
- Test: `tests/delivery-checkout.test.mjs`

**Interfaces:**
- Consumes: `useCart()`, `/api/orders`, `/api/settings`, `useLanguage()`.
- Produces:
  - `/pesan-antar`: Complete delivery checkout with zone selection, fee calculation, and payment simulation.
  - `/pesan-antar/status/[orderNumber]`: Live order tracker with polling.

- [ ] **Step 1: Write failing test for checkout fee computation & status machine**

Create `tests/delivery-checkout.test.mjs` to test:
1. Zone fee mapping: Zona 1 = Rp 10.000, Zona 2 = Rp 18.000, Zona 3 = Rp 25.000.
2. Total amount = subtotal + selected zone fee.
3. Order status progression: `received` -> `preparing` -> `on_delivery` -> `delivered`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/delivery-checkout.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement Delivery & Payment Components**

- `CheckoutForm.tsx`: Recipient details (Nama, No. WhatsApp, Alamat Pengantaran Lengkap, Catatan Pengantaran). Predefined Delivery Zone selector (Zona 1 < 3 km, Zona 2 3-6 km, Zona 3 6-10 km) updating delivery fee and total in real-time. Delivery pause banner if admin activated emergency pause.
- `PaymentModal.tsx`:
  - Methods: QRIS, E-Wallet (GoPay, OVO, ShopeePay), Kartu Debit/Kredit.
  - For QRIS: Generates high-fidelity QR code with 15-minute countdown timer and total amount.
  - Simulation button: "Simulasikan Pembayaran Berhasil" which triggers `POST /api/orders` and redirects to tracking page.
- `src/app/pesan-antar/page.tsx`: Order summary, item list, checkout form, and payment modal.
- `src/app/pesan-antar/status/[orderNumber]/page.tsx`:
  - Visual status stepper: 1. Pesanan Diterima (注文受領) -> 2. Sedang Dimasak (調理中) -> 3. Dalam Pengantaran (配達中) -> 4. Tiba di Tujuan (配達完了).
  - Live polling every 5 seconds to fetch latest status from `/api/orders/[orderNumber]`.
  - Itemized receipt, delivery address, and WhatsApp assistance button.

- [ ] **Step 4: Run delivery checkout test to verify it passes**

Run: `node tests/delivery-checkout.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/delivery/ src/app/pesan-antar/ tests/delivery-checkout.test.mjs
git commit -m "feat: implement delivery checkout, payment simulation, and live status tracker"
```

---

### Task 8: Staff Admin Dashboard (`/admin`)

**Files:**
- Create: `src/app/admin/page.tsx`
- Create: `src/app/api/admin/orders/[id]/route.ts`
- Create: `src/app/api/admin/reservations/[id]/route.ts`
- Create: `src/app/api/admin/menus/[id]/route.ts`
- Create: `src/app/api/admin/settings/route.ts`
- Test: `tests/admin.test.mjs`

**Interfaces:**
- Consumes: Database `oishi_restaurant`.
- Produces: Protected `/admin` dashboard with 4 tabs: Orders Management, Reservations Management, Menu Stock Control, Restaurant Settings.

- [ ] **Step 1: Write failing test for admin endpoints**

Create `tests/admin.test.mjs` to test:
1. Updating order status (`received` -> `preparing` -> `on_delivery` -> `delivered`).
2. Toggling menu availability (`is_available`: 1 -> 0 / 0 -> 1).
3. Updating emergency delivery pause setting.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/admin.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement Admin API Handlers**

- `src/app/api/admin/orders/[id]/route.ts`: PATCH to update `order_status` or `payment_status`.
- `src/app/api/admin/reservations/[id]/route.ts`: PATCH to update `status` (`confirmed`, `cancelled`, `completed`).
- `src/app/api/admin/menus/[id]/route.ts`: PATCH to update price, name, or toggle `is_available`.
- `src/app/api/admin/settings/route.ts`: POST to update settings (e.g. `is_delivery_paused`, `opening_hours`, `max_capacity_per_slot`).

- [ ] **Step 4: Implement Admin Dashboard View**

Create `src/app/admin/page.tsx`:
- Simple PIN/password barrier (default PIN `admin123`).
- **Tab 1: Pesanan Antar**: Real-time order list with sound/badge indicator, status dropdown to progress order status, and prominent emergency toggle button: *"Jeda Pesan Antar / Buka Pesan Antar"*.
- **Tab 2: Reservasi Meja**: Date-filtered table of bookings, customer details, guest count, and action buttons (*Konfirmasi, Tandai Hadir, Batalkan*).
- **Tab 3: Manajemen Menu**: Table of all dishes with image preview, price editor, and instant switch toggle for *"Tersedia / Habis (Sold Out)"*.
- **Tab 4: Pengaturan Restoran**: Form to adjust opening hours, quota per slot, and WhatsApp phone number.

- [ ] **Step 5: Run admin tests to verify they pass**

Run: `node tests/admin.test.mjs`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/app/admin/ src/app/api/admin/ tests/admin.test.mjs
git commit -m "feat: implement staff admin dashboard for orders, reservations, menu stock, and settings"
```

---

### Task 9: End-to-End Verification, Responsive Polish (360px), & phpMyAdmin Evidence

**Files:**
- Modify: `README.md`
- Create: `scripts/verify-all.mjs`
- Test: `tests/e2e-suite.test.mjs`

**Interfaces:**
- Consumes: Complete website running on `localhost:3000` & MySQL on `localhost:3306`.
- Produces: Automated verification proof, clean responsive experience, updated `README.md` with instructions for running the site and inspecting phpMyAdmin.

- [ ] **Step 1: Write comprehensive end-to-end verification script**

Create `scripts/verify-all.mjs` that:
1. Connects to MySQL XAMPP `oishi_restaurant` and checks row counts in all 6 tables.
2. Performs simulated API calls for menu listing, reservation submission, delivery checkout, and status tracking.
3. Tests admin status update flow.
4. Confirms that no orphaned/invalid records exist.

- [ ] **Step 2: Run verification script**

Run: `node scripts/verify-all.mjs`
Expected: All tests pass with summary of database tables.

- [ ] **Step 3: Test production build & responsive layout**

Run: `npm run build`
Expected: Build passes with 0 type errors and optimized static/dynamic routes.
Inspect viewport rendering at 360px (mobile) to verify sticky buttons, noren curtain, and card padding.

- [ ] **Step 4: Update README.md with run instructions & phpMyAdmin guide**

Update `README.md` with:
- Project overview & traditional Japanese design philosophy.
- Tech stack details.
- Step-by-step setup guide (`npm install`, `node scripts/init-db.mjs`, `npm run dev`).
- How to inspect database in phpMyAdmin (`http://localhost/phpmyadmin/` -> database `oishi_restaurant`).
- Admin credentials and endpoints.

- [ ] **Step 5: Commit**

```bash
git add README.md scripts/verify-all.mjs tests/e2e-suite.test.mjs
git commit -m "docs: complete e2e verification and update readme with setup and phpmyadmin guide"
```
