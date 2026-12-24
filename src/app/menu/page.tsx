'use client';

import React, { useState, useEffect } from 'react';
import { Search, Flame, Leaf, ShieldCheck, Filter } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import MenuCard from '@/components/menu/MenuCard';
import MenuModal from '@/components/menu/MenuModal';
import type { MenuItem } from '@/components/home/FeaturedSection';

interface Category {
  id: number;
  slug: string;
  name_id: string;
  name_en: string;
  sort_order: number;
}

export default function MenuPage() {
  const { locale, t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterVegetarian, setFilterVegetarian] = useState(false);
  const [filterSpicy, setFilterSpicy] = useState(false);
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/menus');
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
      if (data.menus) setMenus(data.menus);
    } catch (err) {
      console.error('Failed to load menu list', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter logic
  const filteredMenus = menus.filter((item) => {
    // Category match
    if (selectedCategory !== 'all') {
      // Find category id or slug
      const cat = categories.find((c) => c.slug === selectedCategory);
      if (cat && (item as unknown as { category_id: number }).category_id !== cat.id) {
        return false;
      }
    }

    // Dietary filter
    if (filterVegetarian && !item.is_vegetarian) return false;
    if (filterSpicy && !item.is_spicy) return false;

    // Search query match
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchId = item.name_id.toLowerCase().includes(q);
      const matchEn = item.name_en.toLowerCase().includes(q);
      const matchRomaji = item.name_romaji.toLowerCase().includes(q);
      const matchJp = item.name_jp.toLowerCase().includes(q);
      const matchDesc = item.description_id.toLowerCase().includes(q);
      if (!matchId && !matchEn && !matchRomaji && !matchJp && !matchDesc) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-washi py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nila/10 border border-nila/20 text-xs font-semibold text-nila">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('hero.halalBadge', '100% Halal Certified Ingredients')}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-sumi tracking-tight">
            {t('menu.title', 'Menu Autentik Kami')}
          </h1>
          <p className="text-sm text-sumi-muted font-light">
            {t('menu.subtitle', 'Kelezatan hidangan tradisional Jepang dengan bahan segar bermutu tinggi.')}
          </p>
        </div>

        {/* Filter Bar & Search */}
        <div className="bg-washi-light border border-sumi/15 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          
          {/* Top Search & Dietary toggles */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search input */}
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-sumi-muted absolute left-3.5 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('menu.searchPlaceholder', 'Cari hidangan ramen, sushi, donburi...')}
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-washi border border-sumi/20 rounded-lg focus:outline-none focus:border-nila text-sumi placeholder:text-sumi-muted"
              />
            </div>

            {/* Dietary Filter Buttons */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => setFilterVegetarian(!filterVegetarian)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                  filterVegetarian
                    ? 'bg-green-700 text-washi border-green-700 shadow-xs'
                    : 'bg-washi text-sumi border-sumi/20 hover:border-sumi/40'
                }`}
              >
                <Leaf className="w-3.5 h-3.5" />
                <span>Vegetarian</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterSpicy(!filterSpicy)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                  filterSpicy
                    ? 'bg-vermilion text-washi border-vermilion shadow-xs'
                    : 'bg-washi text-sumi border-sumi/20 hover:border-sumi/40'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Pedas</span>
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-t border-sumi/10 pt-3 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-nila text-washi shadow-sm'
                  : 'bg-washi text-sumi hover:bg-sumi/5 border border-sumi/15'
              }`}
            >
              {t('menu.all', 'Semua Menu')}
            </button>
            {categories.map((cat) => {
              const label = locale === 'en' ? cat.name_en : cat.name_id;
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-nila text-washi shadow-sm'
                      : 'bg-washi text-sumi hover:bg-sumi/5 border border-sumi/15'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

        </div>

        {/* Menu Cards Grid */}
        {isLoading ? (
          <div className="py-20 text-center text-sumi-muted text-sm">
            Memuat menu otentik Oishi...
          </div>
        ) : filteredMenus.length === 0 ? (
          <div className="bg-washi-light border border-sumi/15 rounded-2xl p-12 text-center space-y-3">
            <Filter className="w-8 h-8 text-sumi-muted mx-auto opacity-50" />
            <h3 className="font-serif text-lg font-bold text-sumi">
              Tidak Ada Hidangan yang Cocok
            </h3>
            <p className="text-xs text-sumi-muted max-w-sm mx-auto">
              Coba sesuaikan kata kunci pencarian atau hapus filter vegetarian / pedas yang aktif.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredMenus.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                onSelect={(selected) => setActiveModalItem(selected)}
              />
            ))}
          </div>
        )}

      </div>

      {/* Detail Item Modal */}
      <MenuModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
      />
    </div>
  );
}
