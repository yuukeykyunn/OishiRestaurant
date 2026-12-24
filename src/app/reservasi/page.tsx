'use client';

import React, { useState } from 'react';
import { CalendarDays, Search, Sparkles, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import ReservationWizard from '@/components/reservation/ReservationWizard';
import ReservationLookup from '@/components/reservation/ReservationLookup';

export default function ReservationPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'book' | 'lookup'>('book');

  return (
    <div className="min-h-screen bg-washi py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nila/10 border border-nila/20 text-xs font-semibold text-nila">
            <Sparkles className="w-3.5 h-3.5 text-kogane" />
            <span>{t('reservation.title', 'Reservasi Meja Makan')}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-sumi tracking-tight">
            Pengalaman Bersantap Otentik
          </h1>
          <p className="text-xs sm:text-sm text-sumi-muted font-light leading-relaxed">
            {t(
              'reservation.subtitle',
              'Pastikan meja terbaik untuk momen bersantap Anda bersama keluarga dan kerabat tanpa biaya pemesanan.'
            )}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center">
          <div className="inline-flex p-1.5 bg-washi-light border border-sumi/15 rounded-xl shadow-xs gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('book')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'book'
                  ? 'bg-nila text-washi shadow-sm'
                  : 'text-sumi hover:text-nila hover:bg-sumi/5'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t('reservation.tabBook', 'Buat Reservasi Baru')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lookup')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'lookup'
                  ? 'bg-nila text-washi shadow-sm'
                  : 'text-sumi hover:text-nila hover:bg-sumi/5'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>{t('reservation.tabLookup', 'Cek / Batalkan Reservasi')}</span>
            </button>
          </div>
        </div>

        {/* Content Tab */}
        <div>
          {activeTab === 'book' ? <ReservationWizard /> : <ReservationLookup />}
        </div>

        {/* Traditional Atmosphere Guarantee */}
        <div className="pt-6 border-t border-sumi/10 flex flex-wrap items-center justify-center gap-6 text-xs text-sumi-muted">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Konfirmasi Cepat via WhatsApp</span>
          </div>
          <span>•</span>
          <div>Bebas Biaya Reservasi Meja</div>
          <span>•</span>
          <div>Tersedia Area Tatami Lesehan & Standard</div>
        </div>

      </div>
    </div>
  );
}
