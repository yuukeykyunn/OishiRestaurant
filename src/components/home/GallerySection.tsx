'use client';

import React from 'react';

const galleryPhotos = [
  {
    url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    title: 'Kehangatan Meja Kayu & Mangkok Keramik',
    jp: '和の器と温もり',
  },
  {
    url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
    title: 'Keterampilan Tangan Koki Meracik Sushi',
    jp: '職人の技',
  },
  {
    url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    title: 'Ruang Makan Berpartisi Shoji Tradisional',
    jp: '障子と静寂の空間',
  },
  {
    url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    title: 'Seduhan Teh Hijau Ocha Hangat Segar',
    jp: 'お茶のひととき',
  },
];

export default function GallerySection() {
  return (
    <section className="py-20 bg-washi border-b border-sumi/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-semibold tracking-widest text-kogane uppercase block font-serif">
            — 空間と雰囲気 · ATMOSFER RESTORAN —
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-sumi font-bold">
            Galeri Suasana Oishi
          </h2>
          <p className="text-sm text-sumi-muted">
            Sentuhan kayu alami, pencahayaan temaram yang hangat, dan aroma kuah dashi yang menenangkan setiap langkah Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {galleryPhotos.map((photo, idx) => (
            <div
              key={idx}
              className="group relative h-64 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-sumi/10 bg-sumi"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sumi/80 via-sumi/20 to-transparent flex flex-col justify-end p-4 text-washi transform translate-y-1 group-hover:translate-y-0 transition-transform">
                <span className="text-[10px] text-kogane font-serif tracking-widest block">
                  {photo.jp}
                </span>
                <span className="text-xs font-medium text-washi leading-snug">
                  {photo.title}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
