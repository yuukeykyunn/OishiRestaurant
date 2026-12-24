import assert from 'assert';

async function runTests() {
  console.log('Testing Route Handlers...');

  // 1. Test Menus API
  const { GET: getMenus } = await import('../src/app/api/menus/route.ts');
  const menusRes = await getMenus(new Request('http://localhost:3000/api/menus'));
  assert.strictEqual(menusRes.status, 200, 'Menus API should return 200');
  const menusData = await menusRes.json();
  assert(Array.isArray(menusData.categories), 'Should return categories array');
  assert(menusData.categories.length >= 5, 'Should have at least 5 categories');
  console.log('✓ Menus API passed');

  // 2. Test Settings API
  const { GET: getSettings } = await import('../src/app/api/settings/route.ts');
  const settingsRes = await getSettings(new Request('http://localhost:3000/api/settings'));
  assert.strictEqual(settingsRes.status, 200, 'Settings API should return 200');
  const settingsData = await settingsRes.json();
  assert(typeof settingsData.isOpen === 'boolean', 'Should return isOpen boolean');
  assert(settingsData.settings.restaurant_whatsapp, 'Should have WhatsApp setting');
  console.log('✓ Settings API passed');

  // 3. Test Reservations API
  const { POST: postReservation } = await import('../src/app/api/reservations/route.ts');
  
  // Valid reservation
  const validResReq = new Request('http://localhost:3000/api/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: 'Test Customer',
      customer_email: 'test@example.com',
      customer_phone: '081299998888',
      reservation_date: '2026-12-30',
      reservation_time: '18:00:00',
      guest_count: 4,
      table_preference: 'tatami',
      notes: 'No spicy food for kids',
    }),
  });
  const resSuccess = await postReservation(validResReq);
  assert.strictEqual(resSuccess.status, 201, 'Should create reservation with 201');
  const resSuccessData = await resSuccess.json();
  assert(resSuccessData.code && resSuccessData.code.startsWith('OISHI-RES-'), 'Should return reservation code');
  assert(resSuccessData.whatsapp_url && resSuccessData.whatsapp_url.includes('wa.me'), 'Should return WhatsApp URL');
  console.log('✓ Reservation creation passed');

  // Over-capacity reservation (requesting 50 guests when limit is 30)
  const overCapacityReq = new Request('http://localhost:3000/api/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: 'Big Group',
      customer_email: 'big@example.com',
      customer_phone: '081299998888',
      reservation_date: '2026-12-30',
      reservation_time: '18:00:00',
      guest_count: 50,
      table_preference: 'standard',
    }),
  });
  const overCapacityRes = await postReservation(overCapacityReq);
  assert.strictEqual(overCapacityRes.status, 400, 'Should reject over-capacity with 400');
  console.log('✓ Over-capacity reservation rejected properly');

  // 4. Test Orders API
  const { POST: postOrder } = await import('../src/app/api/orders/route.ts');
  const orderReq = new Request('http://localhost:3000/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: 'Rian Wijaya',
      customer_phone: '081377776666',
      customer_email: 'rian@example.com',
      delivery_address: 'Jl. Melawai Raya No. 10, Jakarta Selatan',
      delivery_area: 'Zona 1 (< 3 km)',
      delivery_fee: 10000,
      payment_method: 'qris',
      items: [
        { menu_id: 1, menu_name: 'Oishi Shoyu Ramen Khas', price: 68000, quantity: 2 },
        { menu_id: 4, menu_name: 'Salmon Aburi Cheese Roll', price: 78000, quantity: 1 },
      ],
      notes: 'Send chopsticks please',
    }),
  });
  const orderRes = await postOrder(orderReq);
  assert.strictEqual(orderRes.status, 201, 'Should create order with 201');
  const orderData = await orderRes.json();
  assert(orderData.order_number && orderData.order_number.startsWith('ORD-'), 'Should return order number');
  assert.strictEqual(orderData.total_amount, 224000, 'Total should be (68000*2) + 78000 + 10000 = 224000');
  console.log('✓ Order creation & atomic items insert passed');

  console.log('ALL API ROUTE TESTS PASSED.');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('API TEST FAILED:', err);
  process.exit(1);
});
