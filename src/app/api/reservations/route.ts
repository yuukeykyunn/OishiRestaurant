import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const pool = getDbPool();

    if (date) {
      // Return booked guest count per time slot on that date
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT reservation_time, SUM(guest_count) as booked_guests
         FROM reservations
         WHERE reservation_date = ? AND status != 'cancelled'
         GROUP BY reservation_time`,
        [date]
      );

      const [settings] = await pool.query<RowDataPacket[]>(
        'SELECT setting_value FROM restaurant_settings WHERE setting_key = "max_capacity_per_slot"'
      );
      const maxCapacity = settings[0] ? parseInt(settings[0].setting_value, 10) : 30;

      const slotUsage: Record<string, number> = {};
      for (const r of rows) {
        // Standardize time format to HH:MM:SS
        const timeKey = String(r.reservation_time);
        slotUsage[timeKey] = Number(r.booked_guests);
      }

      return NextResponse.json({
        date,
        maxCapacity,
        slotUsage,
      });
    }

    // Default: return recent reservations
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM reservations ORDER BY reservation_date DESC, reservation_time DESC LIMIT 50'
    );
    return NextResponse.json({ reservations: rows });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customer_name,
      customer_email,
      customer_phone,
      reservation_date,
      reservation_time,
      guest_count,
      table_preference = 'standard',
      notes = '',
    } = body;

    if (!customer_name || !customer_email || !customer_phone || !reservation_date || !reservation_time || !guest_count) {
      return NextResponse.json({ error: 'Data reservasi tidak lengkap.' }, { status: 400 });
    }

    const count = parseInt(guest_count, 10);
    if (isNaN(count) || count < 1 || count > 10) {
      return NextResponse.json({ error: 'Jumlah tamu harus antara 1 sampai 10 orang.' }, { status: 400 });
    }

    const pool = getDbPool();

    // Check max capacity setting
    const [settingRows] = await pool.query<RowDataPacket[]>(
      'SELECT setting_value FROM restaurant_settings WHERE setting_key = "max_capacity_per_slot"'
    );
    const maxCapacity = settingRows[0] ? parseInt(settingRows[0].setting_value, 10) : 30;

    // Check current bookings for this slot
    const [capacityCheck] = await pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(guest_count), 0) as current_guests
       FROM reservations
       WHERE reservation_date = ? AND reservation_time = ? AND status != 'cancelled'`,
      [reservation_date, reservation_time]
    );

    const currentGuests = Number(capacityCheck[0]?.current_guests || 0);
    if (currentGuests + count > maxCapacity) {
      return NextResponse.json({
        error: `Kapasitas meja pada jam ini sudah penuh (Tersisa ${Math.max(0, maxCapacity - currentGuests)} kursi).`,
      }, { status: 400 });
    }

    // Generate unique booking code
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const dateFormatted = reservation_date.replace(/-/g, '');
    const code = `OISHI-RES-${dateFormatted}-${randomSuffix}`;

    await pool.query<ResultSetHeader>(
      `INSERT INTO reservations 
       (code, customer_name, customer_email, customer_phone, reservation_date, reservation_time, guest_count, table_preference, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
      [
        code,
        customer_name,
        customer_email,
        customer_phone,
        reservation_date,
        reservation_time,
        count,
        table_preference,
        notes,
      ]
    );

    // Fetch restaurant WhatsApp number from settings
    const [waSetting] = await pool.query<RowDataPacket[]>(
      'SELECT setting_value FROM restaurant_settings WHERE setting_key = "restaurant_whatsapp"'
    );
    const restaurantWa = waSetting[0]?.setting_value || '6281234567890';

    const waMessage = 
      `*KONFIRMASI RESERVASI OISHI RESTAURANT*\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `Kode Reservasi: *${code}*\n` +
      `Nama Pemesan: ${customer_name}\n` +
      `Tanggal: ${reservation_date}\n` +
      `Jam: ${reservation_time}\n` +
      `Jumlah Tamu: ${count} Orang\n` +
      `Pilihan Meja: ${table_preference.toUpperCase()}\n` +
      (notes ? `Catatan: ${notes}\n` : '') +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `Halo Oishi Restaurant, saya ingin mengonfirmasi kedatangan reservasi meja saya. Arigatou gozaimasu!`;

    const whatsapp_url = `https://wa.me/${restaurantWa}?text=${encodeURIComponent(waMessage)}`;

    return NextResponse.json({
      success: true,
      code,
      whatsapp_url,
      reservation: {
        code,
        customer_name,
        customer_email,
        customer_phone,
        reservation_date,
        reservation_time,
        guest_count: count,
        table_preference,
        status: 'confirmed',
      },
    }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
