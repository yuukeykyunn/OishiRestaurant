import { getDbPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2';
import HeroSection from '@/components/home/HeroSection';
import FeaturedSection, { MenuItem } from '@/components/home/FeaturedSection';
import StorySection from '@/components/home/StorySection';
import GallerySection from '@/components/home/GallerySection';
import LocationSection from '@/components/home/LocationSection';

export const dynamic = 'force-dynamic';

async function getHomepageData() {
  try {
    const pool = getDbPool();
    const [menuRows] = await pool.query<RowDataPacket[]>(
      `SELECT m.*, c.slug as category_slug
       FROM menus m
       JOIN categories c ON m.category_id = c.id
       WHERE m.is_featured = 1 AND m.is_available = 1
       LIMIT 6`
    );

    const featuredMenus: MenuItem[] = menuRows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      name_id: String(r.name_id),
      name_en: String(r.name_en),
      name_jp: String(r.name_jp),
      name_romaji: String(r.name_romaji),
      description_id: String(r.description_id),
      description_en: String(r.description_en),
      price: Number(r.price),
      image_url: String(r.image_url),
      is_halal: Boolean(r.is_halal),
      is_vegetarian: Boolean(r.is_vegetarian),
      is_spicy: Boolean(r.is_spicy),
      is_available: Boolean(r.is_available),
      is_featured: Boolean(r.is_featured),
      allergens: typeof r.allergens === 'string' ? JSON.parse(r.allergens) : r.allergens || [],
    }));

    const [settingRows] = await pool.query<RowDataPacket[]>(
      'SELECT setting_key, setting_value FROM restaurant_settings'
    );
    const settings: Record<string, string> = {};
    for (const s of settingRows) {
      settings[s.setting_key] = s.setting_value;
    }

    // Check if open now based on opening_hours
    let isOpen = true;
    const hoursStr = settings.opening_hours || '11:00 - 21:00';
    const match = hoursStr.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
    if (match) {
      const openHour = parseInt(match[1], 10);
      const openMin = parseInt(match[2], 10);
      const closeHour = parseInt(match[3], 10);
      const closeMin = parseInt(match[4], 10);

      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const openMinutes = openHour * 60 + openMin;
      const closeMinutes = closeHour * 60 + closeMin;

      isOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
    }

    return { featuredMenus, settings, isOpen };
  } catch (err) {
    console.error('Error fetching homepage data:', err);
    return { featuredMenus: [], settings: {}, isOpen: true };
  }
}

export default async function HomePage() {
  const { featuredMenus, settings, isOpen } = await getHomepageData();

  return (
    <div className="flex flex-col min-h-screen">
      <HeroSection />
      <FeaturedSection featuredMenus={featuredMenus} />
      <StorySection />
      <GallerySection />
      <LocationSection isOpen={isOpen} settings={settings} />
    </div>
  );
}
