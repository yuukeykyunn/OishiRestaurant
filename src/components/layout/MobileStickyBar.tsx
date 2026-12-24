'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarDays, ShoppingBag } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function MobileStickyBar() {
  const { t } = useLanguage();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-washi/95 backdrop-blur-md border-t border-sumi/10 px-3 py-2.5 shadow-[0_-4px_12px_rgba(31,27,24,0.08)]">
      <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
        <Link
          href="/reservasi"
          className="flex items-center justify-center gap-1.5 bg-nila hover:bg-nila-light text-washi text-xs font-medium py-2.5 px-2 rounded transition-colors shadow-sm active:scale-[0.98]"
        >
          <CalendarDays className="w-3.5 h-3.5 text-kogane" />
          <span className="truncate">{t('nav.reservation', 'Reservasi')}</span>
        </Link>
        <Link
          href="/pesan-antar"
          className="flex items-center justify-center gap-1.5 bg-vermilion hover:bg-vermilion-hover text-washi text-xs font-medium py-2.5 px-2 rounded transition-colors shadow-sm active:scale-[0.98]"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-washi" />
          <span className="truncate">{t('nav.delivery', 'Pesan Antar')}</span>
        </Link>
      </div>
    </div>
  );
}
