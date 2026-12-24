'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function StorySection() {
  const { t } = useLanguage();

  return (
    <section id="cerita" className="py-24 bg-gradient-to-b from-washi to-washi-light border-b border-sumi/10 relative overflow-hidden">
      
      {/* Shoji pattern background texture */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left: Atmospheric imagery composite */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              <div className="rounded-xl overflow-hidden shadow-xl border border-sumi/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
                  alt="Suasana Ruang Makan Oishi"
                  className="w-full h-80 object-cover"
                />
              </div>

              {/* Overlapping secondary image */}
              <div className="absolute -bottom-8 -right-4 w-44 h-44 rounded-lg overflow-hidden shadow-2xl border-4 border-washi hidden sm:block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80"
                  alt="Ramen Oishi"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Japanese Seal / Inkan Hanko graphic */}
              <div className="absolute -top-4 -left-4 w-14 h-14 rounded-full border-2 border-vermilion text-vermilion flex items-center justify-center font-serif text-sm font-bold rotate-[-12deg] bg-washi/90 shadow-xs">
                美味し
              </div>
            </div>
          </div>

          {/* Right: The Touching Story */}
          <div className="lg:col-span-7 space-y-6 pt-6 lg:pt-0">
            <div>
              <span className="text-xs font-semibold tracking-widest text-kogane uppercase block font-serif">
                — {t('story.badge', 'Kisah Oishi')} —
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-sumi font-bold mt-1 tracking-tight leading-snug">
                {t('story.title', 'Bermula dari Tugas Sekolah, Tumbuh Menjadi Rumah Rasa')}
              </h2>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-sumi-light leading-relaxed font-light">
              <p>
                {t('story.p1', "Semuanya berawal dari satu tugas sekolah. Sekelompok remaja SMK diminta membuat website, dan mereka memilih merancang restoran Jepang khayalan bernama Oishi, dari kata Jepang yang berarti 'enak'.")}
              </p>
              <p>
                {t('story.p2', "Awalnya hanya ada coretan di buku catatan: tirai noren biru nila, meja kayu rendah, dan semangkuk ramen yang mengepul. Mereka mencoba resep di dapur rumah dan berkali-kali gagal menggulung sushi. Kaldu pertama terlalu asin, tamagoyaki kedua gosong, tetapi percobaan kesepuluh membuat seisi rumah minta tambah.")}
              </p>
              <p>
                {t('story.p3', "Dari lapak kecil dengan lima menu dan satu lampion kertas, Oishi tumbuh menjadi ruang makan bernuansa kayu dan washi. Sampai hari ini, setiap tamu disambut dengan kehangatan yang sama: Irasshaimase, selamat datang.")}
              </p>
            </div>

            {/* Philosophy Box (Ma - Negative Space) */}
            <div className="p-4 rounded-lg bg-nila/5 border-l-4 border-nila text-xs text-sumi-muted italic leading-relaxed">
              &quot;{t('story.conceptMa', "Konsep 'Ma' (間): Ruang hening dan lapang yang disengaja di antara tata letak, agar pengunjung dapat menikmati ketenangan makan tanpa ketergesaan.")}&quot;
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
