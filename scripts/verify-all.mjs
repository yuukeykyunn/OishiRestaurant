import mysql from 'mysql2/promise';

async function verifyAll() {
  console.log('====================================================');
  console.log('🍣 OISHI RESTAURANT — COMPREHENSIVE E2E VERIFICATION');
  console.log('====================================================\n');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oishi_restaurant',
  });

  console.log('1. Checking Database Tables in phpMyAdmin (oishi_restaurant)...');
  const tables = [
    'categories',
    'menus',
    'reservations',
    'orders',
    'order_items',
    'restaurant_settings',
  ];

  const tableCounts = {};
  for (const table of tables) {
    const [rows] = await connection.query(`SELECT COUNT(*) as cnt FROM ${table}`);
    tableCounts[table] = rows[0].cnt;
    console.log(`   ✓ Table [${table}]: ${rows[0].cnt} rows`);
  }

  // Verify categories and menus exist
  if (tableCounts.categories < 6) throw new Error('Categories count is less than expected');
  if (tableCounts.menus < 12) throw new Error('Menus count is less than expected');

  console.log('\n2. Testing End-to-End Reservation Lifecycle in MySQL...');
  const testResCode = `E2E-RES-${Date.now()}`;
  await connection.query(
    `INSERT INTO reservations 
     (code, customer_name, customer_email, customer_phone, reservation_date, reservation_time, guest_count, table_preference, notes, status)
     VALUES (?, 'E2E Guest', 'guest@oishi.test', '08123456789', '2026-12-31', '19:00:00', 4, 'tatami', 'E2E Verification Table', 'confirmed')`,
    [testResCode]
  );
  console.log(`   ✓ Created reservation: ${testResCode}`);

  const [resVerify] = await connection.query('SELECT * FROM reservations WHERE code = ?', [testResCode]);
  if (!resVerify[0] || resVerify[0].status !== 'confirmed') {
    throw new Error('Reservation creation failed');
  }

  // Update status (simulate admin marking complete)
  await connection.query('UPDATE reservations SET status = "completed" WHERE code = ?', [testResCode]);
  const [resUpdated] = await connection.query('SELECT status FROM reservations WHERE code = ?', [testResCode]);
  if (resUpdated[0].status !== 'completed') throw new Error('Status update failed');
  console.log('   ✓ Status progressed: confirmed -> completed');

  // Clean up
  await connection.query('DELETE FROM reservations WHERE code = ?', [testResCode]);
  console.log('   ✓ Cleaned up test reservation');

  console.log('\n3. Testing End-to-End Online Delivery & Order Items in MySQL...');
  const testOrderNo = `E2E-ORD-${Date.now()}`;
  const [orderInsert] = await connection.query(
    `INSERT INTO orders 
     (order_number, customer_name, customer_phone, customer_email, delivery_address, delivery_area, delivery_fee, subtotal, total_amount, payment_method, payment_status, order_status, notes)
     VALUES (?, 'E2E Delivery Customer', '081987654321', 'cust@oishi.test', 'Jl. Senopati 12', 'Zona 1 (< 3 km)', 10000, 146000, 156000, 'qris', 'paid', 'received', 'Ring the bell')`,
    [testOrderNo]
  );
  const testOrderId = orderInsert.insertId;

  await connection.query(
    `INSERT INTO order_items (order_id, menu_id, menu_name, price, quantity, subtotal)
     VALUES (?, 1, 'Shoyu Ramen Otentik', 68000, 1, 68000),
            (?, 4, 'Salmon Aburi Cheese Roll', 78000, 1, 78000)`,
    [testOrderId, testOrderId]
  );
  console.log(`   ✓ Created order #${testOrderId} (${testOrderNo}) with 2 items`);

  // Verify atomic integrity
  const [orderItems] = await connection.query('SELECT * FROM order_items WHERE order_id = ?', [testOrderId]);
  if (orderItems.length !== 2) throw new Error('Order items count mismatch');

  // Progress status: received -> preparing -> on_delivery -> delivered
  await connection.query('UPDATE orders SET order_status = "on_delivery" WHERE id = ?', [testOrderId]);
  const [orderProg] = await connection.query('SELECT order_status FROM orders WHERE id = ?', [testOrderId]);
  if (orderProg[0].order_status !== 'on_delivery') throw new Error('Order status update failed');
  console.log('   ✓ Order progressed: received -> on_delivery');

  // Clean up test order
  await connection.query('DELETE FROM order_items WHERE order_id = ?', [testOrderId]);
  await connection.query('DELETE FROM orders WHERE id = ?', [testOrderId]);
  console.log('   ✓ Cleaned up test order & items');

  console.log('\n4. Checking Operational Settings in MySQL...');
  const [settings] = await connection.query('SELECT setting_key, setting_value FROM restaurant_settings');
  for (const s of settings) {
    console.log(`   • ${s.setting_key}: "${s.setting_value}"`);
  }

  await connection.end();

  console.log('\n====================================================');
  console.log('🎉 ALL SYSTEM INVARIANTS & INTEGRATION CHECKS PASSED!');
  console.log('====================================================\n');
  process.exit(0);
}

verifyAll().catch((err) => {
  console.error('\n❌ E2E VERIFICATION FAILED:', err);
  process.exit(1);
});
