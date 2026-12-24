import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const pool = getDbPool();

    const [orders] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM orders WHERE order_number = ?',
      [orderNumber]
    );

    if (orders.length === 0) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const order = orders[0];

    const [items] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM order_items WHERE order_id = ?',
      [order.id]
    );

    return NextResponse.json({
      order: {
        ...order,
        items,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
