'use client';

import React, { useState } from 'react';
import { X, Plus, Minus, ShieldCheck, Flame, Leaf, AlertCircle, ShoppingBag } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import type { MenuItem } from '@/components/home/FeaturedSection';

interface MenuModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export default function MenuModal({ item, onClose }: MenuModalProps) {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  if (!item) return null;

  const title = locale === 'en' ? item.name_en : item.name_id;
  const description = locale === 'en' ? item.description_en : item.description_id;

  const handleAdd = () => {
    addItem(
      {
        id: item.id,
        name: title,
        price: item.price,
        image_url: item.image_url,
      },
      quantity,
      notes
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-sumi/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-washi rounded-2xl border border-sumi/20 shadow-2xl max-w-lg w-full overflow-hidden z-10 animate-fade-in my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 bg-sumi/70 hover:bg-sumi text-washi p-1.5 rounded-full backdrop-blur-xs transition-colors"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Dish Hero Image */}
        <div className="relative h-60 w-full overflow-hidden bg-sumi">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image_url}
            alt={title}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 left-3 bg-sumi/80 backdrop-blur-md px-3 py-1 rounded text-washi text-xs font-serif">
            <span className="font-bold text-sm">{item.name_jp}</span>
            <span className="text-kogane ml-2 text-[11px] font-mono">({item.name_romaji})</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold text-sumi">
                {title}
              </h3>
              <span className="font-serif text-xl font-bold text-nila font-mono">
                Rp {item.price.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                <span>Halal</span>
              </span>
              {item.is_vegetarian && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-green-100 text-green-800 px-2 py-0.5 rounded border border-green-300">
                  <Leaf className="w-3 h-3" />
                  <span>Vegetarian</span>
                </span>
              )}
              {item.is_spicy && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-rose-100 text-rose-800 px-2 py-0.5 rounded border border-rose-300">
                  <Flame className="w-3 h-3" />
                  <span>Pedas (Karakuchi)</span>
                </span>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-sumi-light leading-relaxed">
            {description}
          </p>

          {/* Allergens Info */}
          {item.allergens && item.allergens.length > 0 && (
            <div className="p-3 rounded-lg bg-sumi/5 border border-sumi/10 text-xs text-sumi-muted flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-kogane shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-sumi block">{t('menu.allergens', 'Informasi Alergen:')}</span>
                <span className="capitalize">{item.allergens.join(', ')}</span>
              </div>
            </div>
          )}

          {/* Special Notes input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-sumi block">
              Catatan Khusus (Opsional):
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: jangan pakai daun bawang, kuah dipisah..."
              className="w-full text-xs p-2.5 rounded border border-sumi/20 bg-washi-light focus:outline-none focus:border-nila"
            />
          </div>

          {/* Quantity and Add Button */}
          <div className="pt-3 border-t border-sumi/10 flex items-center justify-between gap-4">
            <div className="flex items-center border border-sumi/20 rounded-lg bg-washi-light">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 hover:bg-sumi/5 text-sumi transition-colors"
                title="Kurangi"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-sm font-bold font-mono text-sumi">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="p-2 hover:bg-sumi/5 text-sumi transition-colors"
                title="Tambah"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!item.is_available}
              onClick={handleAdd}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded text-xs font-semibold shadow-md transition-all ${
                item.is_available
                  ? 'bg-vermilion hover:bg-vermilion-hover text-washi active:scale-[0.98]'
                  : 'bg-sumi/20 text-sumi-muted cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {item.is_available
                  ? `${t('menu.addToCart', 'Tambah ke Pesanan')} — Rp ${(item.price * quantity).toLocaleString('id-ID')}`
                  : t('menu.soldOut', 'Stok Habis')}
              </span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
