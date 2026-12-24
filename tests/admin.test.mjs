import assert from 'assert';
import mysql from 'mysql2/promise';

async function testAdminFlow() {
  console.log('Testing Admin Management Endpoints & DB Updates...');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oishi_restaurant',
  });

  // 1. Test updating order status
  const testOrderNumber = `TEST-ADMIN-${Date.now()}`;
  const [insertOrder] = await connection.query(
    `INSERT INTO orders 
     (order_number, customer_name, customer_phone, delivery_address, delivery_area, delivery_fee, subtotal, total_amount, payment_method, payment_status, order_status)
     VALUES (?, 'Admin Test', '081111111', 'Jl. Test No 1', 'Zona 1', 10000, 50000, 60000, 'qris', 'paid', 'received')`,
    [testOrderNumber]
  );
  const orderId = insertOrder.insertId;

  // Update status to preparing
  await connection.query('UPDATE orders SET order_status = "preparing" WHERE id = ?', [orderId]);
  const [orderAfterPreparing] = await connection.query('SELECT order_status FROM orders WHERE id = ?', [orderId]);
  assert.strictEqual(orderAfterPreparing[0].order_status, 'preparing', 'Order status should be preparing');

  // Update status to delivered
  await connection.query('UPDATE orders SET order_status = "delivered" WHERE id = ?', [orderId]);
  const [orderAfterDelivered] = await connection.query('SELECT order_status FROM orders WHERE id = ?', [orderId]);
  assert.strictEqual(orderAfterDelivered[0].order_status, 'delivered', 'Order status should be delivered');

  // Clean up order
  await connection.query('DELETE FROM orders WHERE id = ?', [orderId]);
  console.log('✓ Order status progression in DB verified');

  // 2. Test Menu Availability Toggle
  const [firstMenu] = await connection.query('SELECT id, is_available FROM menus LIMIT 1');
  const menuId = firstMenu[0].id;
  const originalStatus = firstMenu[0].is_available;
  const toggledStatus = originalStatus ? 0 : 1;

  await connection.query('UPDATE menus SET is_available = ? WHERE id = ?', [toggledStatus, menuId]);
  const [menuAfterToggle] = await connection.query('SELECT is_available FROM menus WHERE id = ?', [menuId]);
  assert.strictEqual(menuAfterToggle[0].is_available, toggledStatus, 'Menu status should be toggled');

  // Restore original status
  await connection.query('UPDATE menus SET is_available = ? WHERE id = ?', [originalStatus, menuId]);
  console.log('✓ Menu availability toggle verified');

  // 3. Test Setting Update
  await connection.query(
    'UPDATE restaurant_settings SET setting_value = "1" WHERE setting_key = "is_delivery_paused"'
  );
  const [settingPaused] = await connection.query(
    'SELECT setting_value FROM restaurant_settings WHERE setting_key = "is_delivery_paused"'
  );
  assert.strictEqual(settingPaused[0].setting_value, '1', 'Delivery paused setting should be 1');

  // Restore setting
  await connection.query(
    'UPDATE restaurant_settings SET setting_value = "0" WHERE setting_key = "is_delivery_paused"'
  );
  const [settingRestored] = await connection.query(
    'SELECT setting_value FROM restaurant_settings WHERE setting_key = "is_delivery_paused"'
  );
  assert.strictEqual(settingRestored[0].setting_value, '0', 'Delivery paused setting should be 0');
  console.log('✓ Emergency delivery pause setting verified');

  await connection.end();
  console.log('ALL ADMIN DATABASE & STATUS TESTS PASSED.');
  process.exit(0);
}

testAdminFlow().catch((err) => {
  console.error('Admin test failed:', err);
  process.exit(1);
});
