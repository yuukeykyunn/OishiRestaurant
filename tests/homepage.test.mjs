import assert from 'assert';
import mysql from 'mysql2/promise';

function isStoreOpen(openingHoursStr, currentHour, currentMinute) {
  const match = openingHoursStr.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return false;
  const openMinutes = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  const closeMinutes = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
  const nowMinutes = currentHour * 60 + currentMinute;
  return nowMinutes >= openMinutes && nowMinutes <= closeMinutes;
}

async function testHomepageLogic() {
  console.log('Testing Homepage business logic & data...');

  // Test 1: Operating hours logic
  assert.strictEqual(isStoreOpen('11:00 - 21:00', 14, 30), true, '14:30 should be open');
  assert.strictEqual(isStoreOpen('11:00 - 21:00', 10, 59), false, '10:59 should be closed');
  assert.strictEqual(isStoreOpen('11:00 - 21:00', 21, 0), true, '21:00 should be open');
  assert.strictEqual(isStoreOpen('11:00 - 21:00', 22, 15), false, '22:15 should be closed');
  console.log('✓ Store open/closed calculation verified');

  // Test 2: Database featured dishes query
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oishi_restaurant',
  });

  const [featuredRows] = await connection.query(
    'SELECT id, name_id, name_jp, name_romaji, price, is_featured FROM menus WHERE is_featured = 1'
  );
  assert(featuredRows.length >= 3 && featuredRows.length <= 6, `Featured dishes should be 3-6 items, got ${featuredRows.length}`);
  console.log(`✓ Database has ${featuredRows.length} featured dishes ready for Homepage.`);

  await connection.end();
  console.log('PASS: Homepage logic and featured data verified.');
  process.exit(0);
}

testHomepageLogic().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
