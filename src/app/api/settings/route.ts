import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT setting_key, setting_value FROM restaurant_settings'
    );

    const settings: Record<string, string> = {};
    for (const row of rows) {
      settings[row.setting_key] = row.setting_value;
    }

    // Check if open now based on opening_hours (format: "HH:MM - HH:MM")
    let isOpen = true;
    const hoursStr = settings.opening_hours || '11:00 - 21:00';
    const match = hoursStr.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
    if (match) {
      const openHour = parseInt(match[1], 10);
      const openMin = parseInt(match[2], 10);
      const closeHour = parseInt(match[3], 10);
      const closeMin = parseInt(match[4], 10);

      const now = new Date();
      // Use local hours (Jakarta WIB UTC+7 or machine local)
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const openMinutes = openHour * 60 + openMin;
      const closeMinutes = closeHour * 60 + closeMin;

      isOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
    }

    const isDeliveryPaused = settings.is_delivery_paused === '1';

    return NextResponse.json({
      settings,
      isOpen,
      isDeliveryPaused,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
