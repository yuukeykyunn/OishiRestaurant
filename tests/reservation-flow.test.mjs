import assert from 'assert';
import mysql from 'mysql2/promise';

function generateWhatsAppUrl(phone, data) {
  const message =
    `*KONFIRMASI RESERVASI OISHI RESTAURANT*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `Kode Reservasi: *${data.code}*\n` +
    `Nama Pemesan: ${data.name}\n` +
    `Tanggal: ${data.date}\n` +
    `Jam: ${data.time}\n` +
    `Jumlah Tamu: ${data.guestCount} Orang\n` +
    `Pilihan Meja: ${data.tablePreference.toUpperCase()}\n` +
    (data.notes ? `Catatan: ${data.notes}\n` : '') +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `Halo Oishi Restaurant, saya ingin mengonfirmasi kedatangan reservasi meja saya. Arigatou gozaimasu!`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

async function testReservationFlow() {
  console.log('Testing Reservation Flow Logic...');

  // 1. Test WhatsApp generator
  const waUrl = generateWhatsAppUrl('6281234567890', {
    code: 'OISHI-RES-20261230-1234',
    name: 'Ahmad Faiz',
    date: '2026-12-30',
    time: '19:00:00',
    guestCount: 4,
    tablePreference: 'tatami',
    notes: 'Dekat jendela',
  });
  assert(waUrl.startsWith('https://wa.me/6281234567890?text='), 'Must point to correct wa.me endpoint');
  assert(waUrl.includes('OISHI-RES-20261230-1234'), 'Must encode booking code');
  assert(waUrl.includes('TATAMI'), 'Must include seating preference');
  console.log('✓ WhatsApp URL generator passed');

  // 2. Test database lookup and cancellation directly in MySQL
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oishi_restaurant',
  });

  const testCode = `TEST-RES-${Date.now()}`;
  await connection.query(
    `INSERT INTO reservations 
     (code, customer_name, customer_email, customer_phone, reservation_date, reservation_time, guest_count, table_preference, notes, status)
     VALUES (?, 'Budi Test', 'budi@test.com', '08123456789', '2026-12-30', '18:00:00', 2, 'standard', 'Test notes', 'confirmed')`,
    [testCode]
  );

  const [created] = await connection.query('SELECT * FROM reservations WHERE code = ?', [testCode]);
  assert.strictEqual(created[0].status, 'confirmed', 'Initial status should be confirmed');

  // Cancel reservation
  await connection.query('UPDATE reservations SET status = "cancelled" WHERE code = ?', [testCode]);
  const [cancelled] = await connection.query('SELECT * FROM reservations WHERE code = ?', [testCode]);
  assert.strictEqual(cancelled[0].status, 'cancelled', 'Status should be cancelled');

  // Clean up test row
  await connection.query('DELETE FROM reservations WHERE code = ?', [testCode]);
  await connection.end();

  console.log('✓ Reservation DB creation, cancellation, and cleanup verified.');
  process.exit(0);
}

testReservationFlow().catch((err) => {
  console.error('Reservation flow test failed:', err);
  process.exit(1);
});
