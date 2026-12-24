import mysql from 'mysql2/promise';

async function initDb() {
  console.log('Connecting to MySQL host 127.0.0.1:3306...');

  // Connect to MySQL server (without specifying DB first to create database)
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log('Connected to MySQL server.');

  // Create database
  await connection.query(`
    CREATE DATABASE IF NOT EXISTS oishi_restaurant
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  `);
  console.log('Database oishi_restaurant created or confirmed.');

  await connection.changeUser({ database: 'oishi_restaurant' });

  // Drop tables in reverse order for clean re-seeding
  await connection.query(`
    SET FOREIGN_KEY_CHECKS = 0;
    DROP TABLE IF EXISTS order_items;
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS reservations;
    DROP TABLE IF EXISTS menus;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS restaurant_settings;
    SET FOREIGN_KEY_CHECKS = 1;
  `);

  console.log('Creating tables...');

  // 1. Categories
  await connection.query(`
    CREATE TABLE categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(50) NOT NULL UNIQUE,
      name_id VARCHAR(100) NOT NULL,
      name_en VARCHAR(100) NOT NULL,
      sort_order INT DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 2. Menus
  await connection.query(`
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
      image_url VARCHAR(500) NOT NULL,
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
  `);

  // 3. Reservations
  await connection.query(`
    CREATE TABLE reservations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(30) NOT NULL UNIQUE,
      customer_name VARCHAR(100) NOT NULL,
      customer_email VARCHAR(100) NOT NULL,
      customer_phone VARCHAR(30) NOT NULL,
      reservation_date DATE NOT NULL,
      reservation_time TIME NOT NULL,
      guest_count INT NOT NULL,
      table_preference VARCHAR(50) DEFAULT 'standard',
      notes TEXT,
      status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 4. Orders
  await connection.query(`
    CREATE TABLE orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_number VARCHAR(40) NOT NULL UNIQUE,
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
  `);

  // 5. Order Items
  await connection.query(`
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
  `);

  // 6. Restaurant Settings
  await connection.query(`
    CREATE TABLE restaurant_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      setting_key VARCHAR(50) NOT NULL UNIQUE,
      setting_value TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('Tables created successfully. Seeding initial data...');

  // Seed Categories
  const categories = [
    { slug: 'ramen', name_id: 'Ramen & Kuah', name_en: 'Ramen & Noodles', sort_order: 1 },
    { slug: 'sushi', name_id: 'Sushi & Sashimi', name_en: 'Sushi & Sashimi', sort_order: 2 },
    { slug: 'donburi', name_id: 'Donburi (Nasi Mangkuk)', name_en: 'Rice Bowls (Donburi)', sort_order: 3 },
    { slug: 'side-dishes', name_id: 'Hidangan Pembuka (Ippin)', name_en: 'Appetizers & Sides', sort_order: 4 },
    { slug: 'desserts', name_id: 'Pencuci Mulut (Kanmi)', name_en: 'Japanese Desserts', sort_order: 5 },
    { slug: 'drinks', name_id: 'Minuman Tradisional', name_en: 'Beverages', sort_order: 6 },
  ];

  for (const cat of categories) {
    await connection.query(
      'INSERT INTO categories (slug, name_id, name_en, sort_order) VALUES (?, ?, ?, ?)',
      [cat.slug, cat.name_id, cat.name_en, cat.sort_order]
    );
  }

  // Seed Menus
  const menus = [
    // RAMEN
    {
      category_id: 1,
      slug: 'oishi-shoyu-ramen',
      name_id: 'Oishi Shoyu Ramen Khas',
      name_en: 'Signature Oishi Shoyu Ramen',
      name_jp: '特製醤油ラーメン',
      name_romaji: 'Tokusei Shoyu Ramen',
      description_id: 'Mi kenyal dengan kaldu ayam kampung bening 12 jam bersaus shoyu artisanal, potongan ayam chashu panggang, telur ajitsuke tamago lembut, menma, dan nori.',
      description_en: 'Artisanal 12-hour chicken broth with natural shoyu tare, grilled chicken chashu, soft ajitsuke egg, braised menma, and crispy nori.',
      price: 68000,
      image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['telur', 'kedelai', 'gluten']),
      is_available: true,
      is_featured: true,
    },
    {
      category_id: 1,
      slug: 'spicy-tori-paitan-ramen',
      name_id: 'Spicy Tori Paitan Ramen',
      name_en: 'Spicy Rich Chicken Ramen',
      name_jp: '辛口鶏白湯ラーメン',
      name_romaji: 'Karakuchi Tori Paitan Ramen',
      description_id: 'Kaldu ayam putih kental gurih berpadu minyak cabai ra-yu buatan sendiri, ayam chashu cincang pedas, rebung, dan daun bawang segar.',
      description_en: 'Rich creamy collagen chicken broth infused with housemade ra-yu chili oil, spicy minced chicken, bamboo shoots, and scallions.',
      price: 72000,
      image_url: 'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: true,
      allergens: JSON.stringify(['telur', 'kedelai', 'gluten', 'wijen']),
      is_available: true,
      is_featured: true,
    },
    {
      category_id: 1,
      slug: 'kinoko-miso-ramen',
      name_id: 'Kinoko Miso Ramen (Vegetarian)',
      name_en: 'Mushroom Miso Vegetarian Ramen',
      name_jp: '茸味噌ラーメン',
      name_romaji: 'Kinoko Miso Ramen',
      description_id: 'Kaldu dashi sayur dan pasta miso merah Kyoto dengan aneka jamur shiitake, shimeji, tahu lembut, jagung manis pipil, dan minyak wijen harum.',
      description_en: 'Hearty Kyoto red miso & vegetable dashi broth topped with assorted shiitake, shimeji mushrooms, silken tofu, and sweet corn.',
      price: 62000,
      image_url: 'https://images.unsplash.com/photo-1623341214825-9f4f963727da?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: true,
      is_spicy: false,
      allergens: JSON.stringify(['kedelai', 'gluten', 'wijen']),
      is_available: true,
      is_featured: false,
    },

    // SUSHI
    {
      category_id: 2,
      slug: 'salmon-aburi-roll',
      name_id: 'Salmon Aburi Cheese Roll',
      name_en: 'Torched Salmon & Cheese Roll',
      name_jp: '炙りサーモンロール',
      name_romaji: 'Aburi Salmon Roll',
      description_id: 'Gulungan sushi isi mentimun kyuri dan kepiting imitasi halal, dibalut salmon Norwegia segar yang dibakar sedikit (aburi), saus mentai bakar, dan tobiko.',
      description_en: 'Sushi roll filled with kyuri cucumber and halal kani, draped with flame-torched Norwegian salmon, smoky mentai sauce, and tobiko.',
      price: 78000,
      image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['seafood', 'telur', 'kedelai', 'susu']),
      is_available: true,
      is_featured: true,
    },
    {
      category_id: 2,
      slug: 'fresh-salmon-sashimi',
      name_id: 'Norwegian Salmon Sashimi (5 pcs)',
      name_en: 'Fresh Salmon Sashimi (5 pcs)',
      name_jp: 'サーモン刺身',
      name_romaji: 'Salmon Sashimi',
      description_id: 'Irisan tebal 5 potong ikan salmon Norwegia kualitas sashimi premium, disajikan di atas es serut dengan wasabi asli dan daun shiso.',
      description_en: 'Five succulent thick slices of sashimi-grade fresh Norwegian salmon served on shaved ice with real wasabi and shiso leaf.',
      price: 85000,
      image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['seafood']),
      is_available: true,
      is_featured: false,
    },
    {
      category_id: 2,
      slug: 'spicy-tuna-maki',
      name_id: 'Spicy Maguro Tuna Maki',
      name_en: 'Spicy Maguro Tuna Roll',
      name_jp: 'スパイシーツナ巻き',
      name_romaji: 'Spicy Tsuna Maki',
      description_id: 'Daging tuna segar cincang berpadu saus sambal khas Jepang, daun bawang, dan taburan remah tempura garing gurih.',
      description_en: 'Fresh yellowfin tuna tossed with spicy Japanese chili sauce, scallions, and golden crunchy tempura flakes.',
      price: 65000,
      image_url: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: true,
      allergens: JSON.stringify(['seafood', 'telur', 'kedelai', 'gluten']),
      is_available: true,
      is_featured: false,
    },

    // DONBURI
    {
      category_id: 3,
      slug: 'wagyu-yakiniku-don',
      name_id: 'Wagyu Beef Yakiniku Don',
      name_en: 'Prime Wagyu Yakiniku Rice Bowl',
      name_jp: '和牛焼肉丼',
      name_romaji: 'Wagyu Yakiniku Don',
      description_id: 'Irisan daging sapi wagyu empuk dimasak saus yakiniku manis gurih di atas nasi jepang hangat, dilengkapi onsen tamago lumer dan taburan biji wijen.',
      description_en: 'Tender sliced prime wagyu beef glazed with sweet savory yakiniku sauce over warm rice, crowned with a silky poached onsen egg.',
      price: 89000,
      image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['telur', 'kedelai', 'wijen', 'gluten']),
      is_available: true,
      is_featured: true,
    },
    {
      category_id: 3,
      slug: 'oyakodon-tradisional',
      name_id: 'Oyakodon Tradisional',
      name_en: 'Classic Oyakodon (Chicken & Egg)',
      name_jp: '親子丼',
      name_romaji: 'Oyakodon',
      description_id: 'Potongan paha ayam lembut dan bawang bombay dimasak saus dashi shoyu, lalu disiram telur setengah matang lembut di atas nasi hangat.',
      description_en: 'Simmered tender chicken thigh and sweet onions in savory dashi broth, bound with velvety soft eggs over steamed Japanese rice.',
      price: 55000,
      image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['telur', 'kedelai', 'gluten']),
      is_available: true,
      is_featured: false,
    },
    {
      category_id: 3,
      slug: 'tori-katsu-curry-don',
      name_id: 'Tori Katsu Curry Don',
      name_en: 'Crispy Chicken Katsu Japanese Curry',
      name_jp: 'チキンカツカレー',
      name_romaji: 'Chikin Katsu Kare',
      description_id: 'Fillet ayam katsu berlapis tepung panko renyah, disajikan bersama saus kari Jepang kental harum dengan wortel dan kentang lembut.',
      description_en: 'Golden crispy chicken cutlet paired with rich, aromatic Japanese curry stew with carrots and potatoes over rice.',
      price: 64000,
      image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['gluten', 'telur', 'kedelai']),
      is_available: true,
      is_featured: false,
    },

    // SIDE DISHES
    {
      category_id: 4,
      slug: 'tori-gyoza-panggang',
      name_id: 'Tori Gyoza Panggang (5 pcs)',
      name_en: 'Pan-Fried Chicken Gyoza (5 pcs)',
      name_jp: '焼き餃子',
      name_romaji: 'Yaki Gyoza',
      description_id: 'Pangsit Jepang isi daging ayam cincang, kubis, dan daun kucai dengan dasar renyah keemasan, disajikan bersama saus celup shoyu cuka.',
      description_en: 'Hand-wrapped dumplings filled with minced chicken and cabbage, pan-seared with a crispy bottom, served with citrus ponzu shoyu.',
      price: 38000,
      image_url: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['gluten', 'kedelai', 'wijen']),
      is_available: true,
      is_featured: false,
    },
    {
      category_id: 4,
      slug: 'ebi-tempura-moriawase',
      name_id: 'Ebi & Yasai Tempura',
      name_en: 'Shrimp & Seasonal Veggie Tempura',
      name_jp: '海老と野菜の天ぷら',
      name_romaji: 'Ebi to Yasai Tempura',
      description_id: 'Udang windu segar dan aneka sayuran musiman dibalut adonan tepung tempura renyah ringan, ditemani kuah tentsuyu hangat dan parutan lobak.',
      description_en: 'Crispy lightly battered tiger prawns and seasonal vegetables served with warm tentsuyu dipping broth and grated daikon.',
      price: 52000,
      image_url: 'https://images.unsplash.com/photo-1615361200141-f45040f367be?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: false,
      is_spicy: false,
      allergens: JSON.stringify(['seafood', 'gluten', 'kedelai']),
      is_available: true,
      is_featured: false,
    },
    {
      category_id: 4,
      slug: 'edamame-sea-salt',
      name_id: 'Edamame Rebus Garam Laut',
      name_en: 'Steamed Edamame with Sea Salt',
      name_jp: '枝豆',
      name_romaji: 'Edamame',
      description_id: 'Kacang kedelai muda jepang pilihan yang direbus segar dan ditaburi kristal garam laut Okinawa murni.',
      description_en: 'Young Japanese soybeans steamed tender and tossed with mineral-rich Okinawa sea salt flakes.',
      price: 25000,
      image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: true,
      is_spicy: false,
      allergens: JSON.stringify(['kedelai']),
      is_available: true,
      is_featured: false,
    },

    // DESSERTS
    {
      category_id: 5,
      slug: 'matcha-parfait-kyoto',
      name_id: 'Kyoto Uji Matcha Parfait',
      name_en: 'Kyoto Uji Matcha Parfait',
      name_jp: '宇治抹茶パフェ',
      name_romaji: 'Uji Matcha Pafe',
      description_id: 'Es krim matcha Uji Kyoto autentik, jeli agar kanten, butiran ketan shiratama dango lembut, pasta kacang merah azuki, dan wafer renyah.',
      description_en: 'Premium Uji green tea gelato, delicate kanten jelly, chewy shiratama mochi, sweet azuki red bean paste, and matcha roll wafer.',
      price: 45000,
      image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: true,
      is_spicy: false,
      allergens: JSON.stringify(['susu', 'gluten']),
      is_available: true,
      is_featured: true,
    },
    {
      category_id: 5,
      slug: 'dorayaki-azuki-ogura',
      name_id: 'Dorayaki Tradisional Azuki',
      name_en: 'Traditional Red Bean Dorayaki',
      name_jp: 'どら焼き',
      name_romaji: 'Dorayaki',
      description_id: 'Pancake jepang lembut keemasan berlapis madu alami dengan isian pasta kacang merah manis lembut buatan tangan.',
      description_en: 'Two fluffy golden honey pancakes sandwiched with handcrafted sweet Azuki red bean paste.',
      price: 28000,
      image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: true,
      is_spicy: false,
      allergens: JSON.stringify(['telur', 'gluten', 'kedelai']),
      is_available: true,
      is_featured: false,
    },

    // DRINKS
    {
      category_id: 6,
      slug: 'ocha-hijau-hangat-dingin',
      name_id: 'Ocha Hijau Jepang (Refill)',
      name_en: 'Japanese Green Tea (Hot / Iced)',
      name_jp: '日本茶（お茶）',
      name_romaji: 'Nihoncha (Ocha)',
      description_id: 'Seduhan daun teh hijau Shizuoka alami tanpa gula dengan aroma panggang yang menenangkan. Tersedia hangat atau dingin.',
      description_en: 'Freshly brewed authentic unsweetened Shizuoka green tea. Served hot or over ice with free refills.',
      price: 18000,
      image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: true,
      is_spicy: false,
      allergens: JSON.stringify([]),
      is_available: true,
      is_featured: false,
    },
    {
      category_id: 6,
      slug: 'yuzu-sparkling-honey',
      name_id: 'Yuzu Honey Sparkling Soda',
      name_en: 'Sparkling Honey Yuzu Mocktail',
      name_jp: '柚子ハニースパークリング',
      name_romaji: 'Yuzu Hani Supakuringu',
      description_id: 'Sari buah jeruk yuzu segar dari prefektur Kochi berpadu madu murni dan soda dingin bersoda yang menyegarkan.',
      description_en: 'Bright aromatic Japanese Kochi Yuzu citrus puree mixed with pure honey and crisp sparkling soda.',
      price: 32000,
      image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
      is_halal: true,
      is_vegetarian: true,
      is_spicy: false,
      allergens: JSON.stringify([]),
      is_available: true,
      is_featured: false,
    },
  ];

  for (const m of menus) {
    await connection.query(
      `INSERT INTO menus (
        category_id, slug, name_id, name_en, name_jp, name_romaji,
        description_id, description_en, price, image_url,
        is_halal, is_vegetarian, is_spicy, allergens, is_available, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        m.category_id, m.slug, m.name_id, m.name_en, m.name_jp, m.name_romaji,
        m.description_id, m.description_en, m.price, m.image_url,
        m.is_halal, m.is_vegetarian, m.is_spicy, m.allergens, m.is_available, m.is_featured
      ]
    );
  }

  // Seed Settings
  const settings = [
    { key: 'opening_hours', value: '11:00 - 21:00' },
    { key: 'max_capacity_per_slot', value: '30' },
    { key: 'is_delivery_paused', value: '0' },
    { key: 'restaurant_whatsapp', value: '6281234567890' },
    { key: 'restaurant_phone', value: '+62 21 7890 1234' },
    { key: 'restaurant_address', value: 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan 12190' },
    { key: 'delivery_zone_1_fee', value: '10000' },
    { key: 'delivery_zone_2_fee', value: '18000' },
    { key: 'delivery_zone_3_fee', value: '25000' },
  ];

  for (const s of settings) {
    await connection.query(
      'INSERT INTO restaurant_settings (setting_key, setting_value) VALUES (?, ?)',
      [s.key, s.value]
    );
  }

  // Seed sample reservation for demonstration
  await connection.query(`
    INSERT INTO reservations (code, customer_name, customer_email, customer_phone, reservation_date, reservation_time, guest_count, table_preference, notes, status)
    VALUES 
    ('OISHI-RES-202612', 'Budi Santoso', 'budi.santoso@example.com', '081234567890', CURDATE(), '18:00:00', 4, 'tatami', 'Ulang tahun pernikahan, mohon meja pojok', 'confirmed'),
    ('OISHI-RES-202613', 'Kenji Tanaka', 'kenji.tanaka@tokyo.jp', '+819012345678', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '19:00:00', 2, 'counter', 'Window view if possible', 'confirmed');
  `);

  // Seed sample order for demonstration
  const [orderResult] = await connection.query(`
    INSERT INTO orders (order_number, customer_name, customer_phone, customer_email, delivery_address, delivery_area, delivery_fee, subtotal, total_amount, payment_method, payment_status, order_status, notes)
    VALUES 
    ('ORD-20261224-0001', 'Siti Rahma', '085712345678', 'siti.rahma@example.com', 'Apartemen Sudirman Tower Lt. 12 No. 12B, Jakarta Pusat', 'Zona 1 (< 3 km)', 10000, 146000, 156000, 'qris', 'paid', 'preparing', 'Tolong sambal dipisah');
  `);

  const sampleOrderId = orderResult.insertId;
  await connection.query(`
    INSERT INTO order_items (order_id, menu_id, menu_name, price, quantity, subtotal)
    VALUES 
    (?, 1, 'Oishi Shoyu Ramen Khas', 68000, 1, 68000),
    (?, 4, 'Salmon Aburi Cheese Roll', 78000, 1, 78000);
  `, [sampleOrderId, sampleOrderId]);

  console.log('Database oishi_restaurant initialized and seeded successfully.');
  await connection.end();
}

initDb().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
