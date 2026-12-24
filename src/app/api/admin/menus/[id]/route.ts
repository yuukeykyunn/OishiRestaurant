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
    const { is_available, price } = body;

    const pool = getDbPool();
    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (is_available !== undefined) {
      updates.push('is_available = ?');
      values.push(is_available ? 1 : 0);
    }

    if (price !== undefined) {
      updates.push('price = ?');
      values.push(Number(price));
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'Tidak ada data menu yang diubah.' }, { status: 400 });
    }

    values.push(Number(id));
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE menus SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Menu tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Data menu berhasil diperbarui.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
