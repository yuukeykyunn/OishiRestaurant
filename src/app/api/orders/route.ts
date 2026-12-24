import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface CartItemInput {
  menu_id: number;
  menu_name: string;
  price: number;
  quantity: number;
}

export async function GET() {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT 50'
    );
    return NextResponse.json({ orders: rows });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const pool = getDbPool();
  const connection = await pool.getConnection();

  try {
    const body = await request.json();
    const {
      customer_name,
      customer_phone,
      customer_email,
      delivery_address,
      delivery_area = 'Zona 1 (< 3 km)',
      delivery_fee = 10000,
      payment_method = 'qris',
      items = [],
      notes = '',
    } = body;

    // Check emergency delivery pause
    const [pauseSetting] = await connection.query<RowDataPacket[]>(
      'SELECT setting_value FROM restaurant_settings WHERE setting_key = "is_delivery_paused"'
    );
    if (pauseSetting[0]?.setting_value === '1') {
      return NextResponse.json(
        { error: 'Mohon maaf, layanan pesan antar sedang dijeda sementara oleh restoran.' },
        { status: 400 }
      );
    }

    if (!customer_name || !customer_phone || !delivery_address) {
      return NextResponse.json(
        { error: 'Nama, nomor telepon, dan alamat pengantaran wajib diisi.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Keranjang belanja tidak boleh kosong.' },
        { status: 400 }
      );
    }

    // Calculate subtotal
    let subtotal = 0;
    const validatedItems: CartItemInput[] = [];
    for (const item of items) {
      const price = Number(item.price);
      const qty = parseInt(item.quantity, 10);
      if (isNaN(price) || isNaN(qty) || qty <= 0) continue;
      subtotal += price * qty;
      validatedItems.push({
        menu_id: Number(item.menu_id),
        menu_name: String(item.menu_name),
        price,
        quantity: qty,
      });
    }

    const fee = Number(delivery_fee) || 0;
    const total_amount = subtotal + fee;

    // Generate unique order number
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const order_number = `ORD-${today}-${rand}`;

    // Begin transaction for atomic insert
    await connection.beginTransaction();

    const [orderResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO orders 
       (order_number, customer_name, customer_phone, customer_email, delivery_address, delivery_area, delivery_fee, subtotal, total_amount, payment_method, payment_status, order_status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', 'received', ?)`,
      [
        order_number,
        customer_name,
        customer_phone,
        customer_email || null,
        delivery_address,
        delivery_area,
        fee,
        subtotal,
        total_amount,
        payment_method,
        notes || null,
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of validatedItems) {
      const itemSubtotal = item.price * item.quantity;
      await connection.query(
        `INSERT INTO order_items (order_id, menu_id, menu_name, price, quantity, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.menu_id, item.menu_name, item.price, item.quantity, itemSubtotal]
      );
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      order_number,
      subtotal,
      delivery_fee: fee,
      total_amount,
      order_status: 'received',
      payment_status: 'paid',
    }, { status: 201 });
  } catch (error: unknown) {
    await connection.rollback();
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    connection.release();
  }
}
