import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { ResultSetHeader } from 'mysql2';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ error: 'Status reservasi wajib diisi.' }, { status: 400 });
    }

    const pool = getDbPool();
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE reservations SET status = ? WHERE id = ?',
      [status, Number(id)]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Reservasi tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Status reservasi berhasil diperbarui.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
