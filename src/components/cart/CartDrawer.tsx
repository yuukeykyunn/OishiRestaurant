'use client';

import React from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';

export default function CartDrawer() {
  const { items, updateQuantity, removeItem, subtotal, itemCount, isCartOpen, setIsCartOpen } = useCart();
  const { t } = useLanguage();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-sumi/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-washi border-l border-sumi/15 shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-sumi/10 flex items-center justify-between bg-washi-light">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-vermilion" />
              <h2 className="font-serif text-lg font-bold text-sumi">
                {t('nav.cart', 'Keranjang Pesanan')} ({itemCount})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1 rounded-full text-sumi-muted hover:text-sumi hover:bg-sumi/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-sumi/5 flex items-center justify-center text-sumi-muted">
                  <ShoppingBag className="w-8 h-8 opacity-40" />
                </div>
                <h3 className="font-serif text-base font-bold text-sumi">
                  Keranjang Anda Masih Kosong
                </h3>
                <p className="text-xs text-sumi-muted max-w-xs">
                  Silakan pilih hidangan favorit Anda dari halaman Menu Digital untuk memulai pesanan antar.
                </p>
                <Link
                  href="/menu"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 inline-flex items-center gap-1.5 bg-nila text-washi text-xs font-semibold px-4 py-2 rounded shadow-xs hover:bg-nila-light transition-colors"
                >
                  <span>Buka Menu Digital</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="bg-washi-light border border-sumi/10 rounded-lg p-3 flex gap-3 shadow-xs items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-16 h-16 rounded object-cover border border-sumi/10 shrink-0"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-sumi truncate">{item.name}</h4>
                    <span className="text-xs text-sumi-muted font-mono block">
                      Rp {item.price.toLocaleString('id-ID')}
                    </span>
                    {item.notes && (
                      <p className="text-[11px] text-sumi-muted italic truncate">
                        &quot;{item.notes}&quot;
                      </p>
                    )}
                  </div>

                  {/* Quantity selector */}
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <div className="flex items-center border border-sumi/20 rounded bg-washi">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:bg-sumi/5 text-sumi-muted hover:text-sumi transition-colors"
                        title="Kurangi"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-bold font-mono text-sumi">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:bg-sumi/5 text-sumi-muted hover:text-sumi transition-colors"
                        title="Tambah"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-rose-600 hover:text-rose-800 text-[11px] flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Subtotal & Checkout */}
          {items.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-sumi/15 bg-washi-light space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-sumi-muted">{t('delivery.subtotal', 'Subtotal Hidangan')}</span>
                <span className="font-serif text-lg font-bold text-sumi font-mono">
                  Rp {subtotal.toLocaleString('id-ID')}
                </span>
              </div>
              <p className="text-[11px] text-sumi-muted">
                *Ongkos kirim dihitung berdasarkan pilihan zona antar pada langkah checkout.
              </p>

              <Link
                href="/pesan-antar"
                onClick={() => setIsCartOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 bg-vermilion hover:bg-vermilion-hover text-washi py-3 px-4 rounded text-sm font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
              >
                <span>{t('delivery.btnPay', 'Lanjut ke Pesan Antar')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
