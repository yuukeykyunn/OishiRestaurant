import { NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get('category');
    const search = searchParams.get('q');
    const pool = getDbPool();

    // Fetch categories
    const [categories] = await pool.query<RowDataPacket[]>(
      'SELECT id, slug, name_id, name_en, sort_order FROM categories ORDER BY sort_order ASC'
    );

    // Build query for menus
    let query = `
      SELECT m.*, c.slug as category_slug, c.name_id as category_name_id, c.name_en as category_name_en
      FROM menus m
      JOIN categories c ON m.category_id = c.id
      WHERE 1=1
    `;
    const params: (string | number)[] = [];

    if (categorySlug && categorySlug !== 'all') {
      query += ' AND c.slug = ?';
      params.push(categorySlug);
    }

    if (search) {
      query += ' AND (m.name_id LIKE ? OR m.name_en LIKE ? OR m.name_romaji LIKE ? OR m.name_jp LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    query += ' ORDER BY c.sort_order ASC, m.id ASC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    // Format rows (parse JSON allergens)
    const menus = rows.map((row) => ({
      ...row,
      price: Number(row.price),
      is_halal: Boolean(row.is_halal),
      is_vegetarian: Boolean(row.is_vegetarian),
      is_spicy: Boolean(row.is_spicy),
      is_available: Boolean(row.is_available),
      is_featured: Boolean(row.is_featured),
      allergens: typeof row.allergens === 'string' ? JSON.parse(row.allergens) : row.allergens || [],
    }));

    return NextResponse.json({
      categories,
      menus,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
