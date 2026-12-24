import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { settings } = body;

    if (!settings || typeof settings !== 'object') {
      return NextResponse.json({ error: 'Data pengaturan tidak valid.' }, { status: 400 });
    }

    const pool = getDbPool();

    for (const [key, value] of Object.entries(settings)) {
      await pool.query(
        `INSERT INTO restaurant_settings (setting_key, setting_value) 
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [key, String(value), String(value)]
      );
    }

    return NextResponse.json({ success: true, message: 'Pengaturan berhasil disimpan.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
