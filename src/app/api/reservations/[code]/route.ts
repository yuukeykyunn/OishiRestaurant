import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const pool = getDbPool();

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM reservations WHERE code = ?',
      [code]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Reservasi tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ reservation: rows[0] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { action } = body;

    const pool = getDbPool();

    if (action === 'cancel') {
      const [result] = await pool.query<ResultSetHeader>(
        'UPDATE reservations SET status = "cancelled" WHERE code = ?',
        [code]
      );

      if (result.affectedRows === 0) {
        return NextResponse.json({ error: 'Reservasi tidak ditemukan.' }, { status: 404 });
      }

      return NextResponse.json({ success: true, message: 'Reservasi berhasil dibatalkan.' });
    }

    return NextResponse.json({ error: 'Aksi tidak valid.' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
