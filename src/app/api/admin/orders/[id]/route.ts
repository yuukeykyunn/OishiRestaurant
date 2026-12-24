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
    const { order_status, payment_status } = body;

    const pool = getDbPool();
    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (order_status) {
      updates.push('order_status = ?');
      values.push(order_status);
    }

    if (payment_status) {
      updates.push('payment_status = ?');
      values.push(payment_status);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'Tidak ada data yang diperbarui.' }, { status: 400 });
    }

    values.push(Number(id));
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Status pesanan berhasil diperbarui.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
