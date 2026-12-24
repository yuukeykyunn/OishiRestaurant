'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Plus } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export interface MenuItem {
  id: number;
  slug: string;
  name_id: string;
  name_en: string;
  name_jp: string;
  name_romaji: string;
  description_id: string;
  description_en: string;
  price: number;
  image_url: string;
  is_halal: boolean;
  is_vegetarian: boolean;
  is_spicy: boolean;
  allergens: string[];
  is_available: boolean;
  is_featured: boolean;
}

interface FeaturedSectionProps {
  featuredMenus: MenuItem[];
  onAddToCart?: (item: MenuItem) => void;
}

export default function FeaturedSection({ featuredMenus, onAddToCart }: FeaturedSectionProps) {
  const { locale, t } = useLanguage();

  return (
    <section className="py-20 bg-washi border-b border-sumi/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-kogane text-xs font-semibold tracking-widest uppercase mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pilihan Koki (Chef Special)</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-sumi font-bold">
              Hidangan Andalan Oishi
            </h2>
            <p className="text-sm text-sumi-muted mt-2 max-w-xl">
              Cita rasa terbaik yang diracik dengan dedikasi tinggi, bahan segar terverifikasi halal, dan keseimbangan bumbu tradisional.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-nila hover:text-vermilion transition-colors group"
          >
            <span>{t('hero.viewMenu', 'Lihat Semua Menu')}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Dishes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredMenus.map((dish) => {
            const title = locale === 'en' ? dish.name_en : dish.name_id;
            const desc = locale === 'en' ? dish.description_en : dish.description_id;

            return (
              <div
                key={dish.id}
                className="bg-washi-light border border-sumi/10 rounded-xl overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group"
              >
                {/* Dish Photo */}
                <div className="relative h-48 w-full overflow-hidden bg-sumi/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dish.image_url}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Kanji Tag */}
                  <div className="absolute top-2.5 right-2.5 bg-sumi/80 text-washi px-2 py-0.5 rounded text-[11px] font-serif backdrop-blur-xs">
                    {dish.name_jp}
                  </div>
                  {/* Dietary badge */}
                  {dish.is_vegetarian && (
                    <div className="absolute top-2.5 left-2.5 bg-green-700/90 text-washi px-2 py-0.5 rounded text-[10px] font-medium">
                      Vegetarian
                    </div>
                  )}
                  {dish.is_spicy && (
                    <div className="absolute top-2.5 left-2.5 bg-vermilion/90 text-washi px-2 py-0.5 rounded text-[10px] font-medium">
                      Spicy 🌶️
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[11px] text-sumi-muted tracking-wide font-mono block">
                      {dish.name_romaji}
                    </span>
                    <h3 className="font-serif text-base font-bold text-sumi group-hover:text-nila transition-colors line-clamp-1 mt-0.5">
                      {title}
                    </h3>
                    <p className="text-xs text-sumi-muted line-clamp-2 mt-1 leading-relaxed">
                      {desc}
                    </p>
                  </div>

                  {/* Price & Action */}
                  <div className="pt-2 border-t border-sumi/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-sumi-muted block uppercase">Harga</span>
                      <span className="text-sm font-bold text-sumi font-mono">
                        Rp {dish.price.toLocaleString('id-ID')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToCart && onAddToCart(dish)}
                      className="inline-flex items-center gap-1 bg-nila hover:bg-vermilion text-washi text-xs font-medium px-3 py-1.5 rounded transition-colors active:scale-95"
                      title="Tambah ke Keranjang"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Pesan</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
