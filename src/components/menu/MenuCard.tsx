'use client';

import React from 'react';
import { Plus, Flame, Leaf, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import type { MenuItem } from '@/components/home/FeaturedSection';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export default function MenuCard({ item, onSelect }: MenuCardProps) {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();

  const title = locale === 'en' ? item.name_en : item.name_id;
  const description = locale === 'en' ? item.description_en : item.description_id;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.is_available) return;
    addItem({
      id: item.id,
      name: title,
      price: item.price,
      image_url: item.image_url,
    });
  };

  return (
    <div
      onClick={() => onSelect(item)}
      className="bg-washi-light border border-sumi/10 rounded-xl overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer group active:scale-[0.99]"
    >
      {/* Top Image Section */}
      <div className="relative h-48 w-full overflow-hidden bg-sumi">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={title}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
            !item.is_available ? 'grayscale opacity-60' : ''
          }`}
        />

        {/* Kanji Tag */}
        <div className="absolute top-2.5 right-2.5 bg-sumi/80 backdrop-blur-xs text-washi px-2 py-0.5 rounded text-[11px] font-serif">
          {item.name_jp}
        </div>

        {/* Status or Dietary badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {!item.is_available ? (
            <span className="bg-rose-700 text-washi text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
              {t('menu.soldOut', 'Stok Habis')}
            </span>
          ) : (
            <>
              {item.is_vegetarian && (
                <span className="bg-green-700/90 text-washi text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-xs flex items-center gap-1">
                  <Leaf className="w-2.5 h-2.5" />
                  <span>Veggie</span>
                </span>
              )}
              {item.is_spicy && (
                <span className="bg-vermilion/90 text-washi text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-xs flex items-center gap-1">
                  <Flame className="w-2.5 h-2.5" />
                  <span>Pedas</span>
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[11px] text-sumi-muted tracking-wide font-mono block">
            {item.name_romaji}
          </span>
          <h3 className="font-serif text-base font-bold text-sumi group-hover:text-nila transition-colors line-clamp-1 mt-0.5">
            {title}
          </h3>
          <p className="text-xs text-sumi-muted line-clamp-2 mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Bottom Price & Button */}
        <div className="pt-2 border-t border-sumi/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-sumi-muted block uppercase">Harga</span>
            <span className="text-sm font-bold text-sumi font-mono">
              Rp {item.price.toLocaleString('id-ID')}
            </span>
          </div>

          <button
            type="button"
            disabled={!item.is_available}
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold shadow-xs transition-all ${
              item.is_available
                ? 'bg-nila hover:bg-vermilion text-washi active:scale-95'
                : 'bg-sumi/15 text-sumi-muted cursor-not-allowed'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{item.is_available ? 'Tambah' : 'Habis'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
