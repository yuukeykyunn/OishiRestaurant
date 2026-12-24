'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, MapPin, Phone, MessageCircle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-sumi text-washi/90 pt-16 pb-24 md:pb-16 border-t-4 border-nila pattern-seigaiha-dark relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand & Cultural Note */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-nila flex items-center justify-center text-washi font-serif text-xl font-bold border border-kogane/40">
                美味
              </div>
              <div>
                <span className="font-serif text-xl font-bold text-washi tracking-wider block">
                  Oishi Restaurant
                </span>
                <span className="text-[10px] tracking-widest uppercase text-kogane">
                  いらっしゃいませ · Irasshaimase
                </span>
              </div>
            </div>
            <p className="text-xs text-washi/70 leading-relaxed">
              {t('story.p1', 'Semuanya berawal dari satu tugas sekolah SMK yang bercita-cita menyajikan pengalaman kuliner otentik bernuansa Jepang tradisional.')}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-nila/40 border border-kogane/30 text-[11px] text-kogane">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Halal (No Pork, Sake, or Mirin)</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm uppercase tracking-wider text-kogane font-semibold">
              Navigasi Cepat
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-washi transition-colors text-washi/80">
                  {t('nav.home', 'Beranda')}
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-washi transition-colors text-washi/80">
                  {t('nav.menu', 'Menu Digital')}
                </Link>
              </li>
              <li>
                <Link href="/reservasi" className="hover:text-washi transition-colors text-washi/80">
                  {t('nav.reservation', 'Reservasi Meja')}
                </Link>
              </li>
              <li>
                <Link href="/pesan-antar" className="hover:text-washi transition-colors text-washi/80">
                  {t('nav.delivery', 'Pesan Antar Makanan')}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-kogane transition-colors text-washi/50 text-[11px]">
                  🔒 {t('nav.admin', 'Panel Manajemen Staf')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours & Schedule */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm uppercase tracking-wider text-kogane font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{t('footer.hours', 'Jam Operasional')}</span>
            </h4>
            <div className="text-xs space-y-1.5 text-washi/80">
              <div className="flex justify-between border-b border-washi/10 pb-1">
                <span>Senin — Jumat</span>
                <span className="font-medium text-washi">11:00 — 21:00 WIB</span>
              </div>
              <div className="flex justify-between border-b border-washi/10 pb-1">
                <span>Sabtu — Minggu</span>
                <span className="font-medium text-washi">10:30 — 22:00 WIB</span>
              </div>
              <p className="text-[11px] text-washi/60 pt-1">
                *Dapur tutup 30 menit sebelum jam operasional berakhir.
              </p>
            </div>
          </div>

          {/* Address & Contact */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm uppercase tracking-wider text-kogane font-semibold flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{t('footer.address', 'Alamat & Kontak')}</span>
            </h4>
            <div className="text-xs space-y-2 text-washi/80">
              <p>Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan 12190</p>
              <div className="flex items-center gap-2 pt-1 text-washi/90">
                <Phone className="w-3.5 h-3.5 text-kogane" />
                <span>+62 21 7890 1234</span>
              </div>
              <div className="flex items-center gap-2 text-washi/90">
                <MessageCircle className="w-3.5 h-3.5 text-green-400" />
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-green-300"
                >
                  WhatsApp: +62 812 3456 7890
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-washi/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-washi/50 gap-3">
          <p>© 2026 Oishi Restaurant. {t('footer.rights', 'Semua Hak Dilindungi.')}</p>
          <p className="text-kogane/80">{t('footer.studentNote', 'Proyek Tugas Sekolah Kejuruan (SMK) RPL')}</p>
        </div>
      </div>
    </footer>
  );
}
