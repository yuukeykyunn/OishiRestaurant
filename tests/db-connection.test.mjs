import mysql from 'mysql2/promise';

async function runTest() {
  console.log('Testing MySQL XAMPP connection to database: oishi_restaurant...');
  
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oishi_restaurant',
  });

  console.log('Connected to MySQL successfully.');

  const [tables] = await connection.query('SHOW TABLES;');
  console.log(`Found ${tables.length} tables in oishi_restaurant.`);
  if (tables.length < 6) {
    throw new Error(`Expected at least 6 tables, found ${tables.length}`);
  }

  const [categories] = await connection.query('SELECT COUNT(*) as count FROM categories;');
  console.log(`Categories count: ${categories[0].count}`);
  if (categories[0].count < 5) {
    throw new Error(`Expected at least 5 categories, got ${categories[0].count}`);
  }

  const [menus] = await connection.query('SELECT COUNT(*) as count FROM menus;');
  console.log(`Menus count: ${menus[0].count}`);
  if (menus[0].count < 15) {
    throw new Error(`Expected at least 15 menus, got ${menus[0].count}`);
  }

  const [settings] = await connection.query('SELECT COUNT(*) as count FROM restaurant_settings;');
  console.log(`Settings count: ${settings[0].count}`);
  if (settings[0].count < 3) {
    throw new Error(`Expected at least 3 settings, got ${settings[0].count}`);
  }

  await connection.end();
  console.log('PASS: Database schema and seed verified successfully.');
}

runTest().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});
