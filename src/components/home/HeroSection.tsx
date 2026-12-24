'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarDays, ShoppingBag, Utensils, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-washi-light via-washi to-washi-dark py-16 md:py-28 border-b border-sumi/10">
      {/* Subtle traditional Japanese pattern background */}
      <div className="absolute inset-0 opacity-15 pointer-events-none pattern-seigaiha"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text & Call to Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Halal Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-nila/10 border border-nila/20 text-xs font-medium text-nila">
              <ShieldCheck className="w-4 h-4 text-nila" />
              <span>{t('hero.halalBadge', '100% Halal: Tanpa Babi, Sake, & Mirin Beralkohol')}</span>
            </div>

            {/* Kanji Tagline & Main Title */}
            <div className="space-y-2">
              <span className="block font-serif text-sm tracking-widest text-kogane uppercase font-semibold">
                — {t('hero.tagline', 'KEHANGATAN TRADISI JEPANG')} —
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-sumi font-bold tracking-tight leading-tight">
                {t('hero.title', 'Kelezatan Otentik yang Berakar pada Tradisi')}
              </h1>
            </div>

            {/* Subtitle & Story Hook */}
            <p className="text-base sm:text-lg text-sumi-light max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
              {t('hero.subtitle', 'Dari kaldu rebusan 12 jam hingga gulungan sushi segar, kami menyambut Anda dengan semangat Irasshaimase.')}
            </p>

            {/* Main Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                href="/menu"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-vermilion hover:bg-vermilion-hover text-washi px-6 py-3.5 rounded text-sm font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
              >
                <Utensils className="w-4 h-4" />
                <span>{t('hero.viewMenu', 'Lihat Menu Lengkap')}</span>
              </Link>
              <Link
                href="/reservasi"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-nila hover:bg-nila-light text-washi px-6 py-3.5 rounded text-sm font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
              >
                <CalendarDays className="w-4 h-4 text-kogane" />
                <span>{t('hero.bookTable', 'Reservasi Meja')}</span>
              </Link>
              <Link
                href="/pesan-antar"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-washi-light hover:bg-white text-sumi border border-sumi/20 px-6 py-3.5 rounded text-sm font-semibold shadow-xs hover:border-sumi/40 transition-all active:scale-[0.98]"
              >
                <ShoppingBag className="w-4 h-4 text-vermilion" />
                <span>{t('hero.orderDelivery', 'Pesan Antar')}</span>
              </Link>
            </div>

            {/* Small note on Japanese aesthetics */}
            <div className="pt-4 flex items-center justify-center lg:justify-start gap-4 text-xs text-sumi-muted">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-kogane" />
                <span>Ruang Tenang & Nyaman</span>
              </div>
              <span>•</span>
              <div>Koki Bersertifikat Halal</div>
              <span>•</span>
              <div>Bebas Biaya Reservasi</div>
            </div>

          </div>

          {/* Right Visual Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Outer decorative wood/shoji frame */}
              <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-[#223A5E]/15 to-[#C5A059]/25 transform rotate-1 filter blur-xs"></div>
              
              <div className="relative rounded-xl overflow-hidden shadow-2xl border-2 border-sumi/10 bg-sumi">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1000&q=85"
                  alt="Hidangan Otentik Oishi Restaurant"
                  className="w-full h-[380px] sm:h-[450px] object-cover hover:scale-105 transition-transform duration-700"
                />
                
                {/* Image Overlay badge */}
                <div className="absolute bottom-4 left-4 right-4 bg-sumi/85 backdrop-blur-md text-washi p-3.5 rounded-lg border border-washi/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-kogane block font-serif">
                      Hidangan Pilihan
                    </span>
                    <span className="font-serif text-sm font-bold block">
                      Salmon Aburi Cheese Roll (炙りサーモン)
                    </span>
                  </div>
                  <span className="text-sm font-bold text-washi bg-vermilion/90 px-2.5 py-1 rounded">
                    Rp 78.000
                  </span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
