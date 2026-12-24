'use client';

import React from 'react';
import { Clock, MapPin, Phone, MessageCircle, Navigation, CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface LocationSectionProps {
  isOpen: boolean;
  settings?: Record<string, string>;
}

export default function LocationSection({ isOpen, settings = {} }: LocationSectionProps) {
  const { t } = useLanguage();

  const hours = settings.opening_hours || '11:00 - 21:00';
  const address = settings.restaurant_address || 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan 12190';
  const phone = settings.restaurant_phone || '+62 21 7890 1234';
  const wa = settings.restaurant_whatsapp || '6281234567890';

  return (
    <section id="lokasi" className="py-20 bg-washi-light border-b border-sumi/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Details Card */}
          <div className="lg:col-span-5 bg-washi border border-sumi/15 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
            
            <div className="space-y-4">
              {/* Live Status Badge */}
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-kogane font-serif font-bold">
                  — 営業時間 · JAM OPERASIONAL —
                </span>
                {isOpen ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Buka Sekarang</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Sedang Tutup</span>
                  </span>
                )}
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl text-sumi font-bold">
                Kunjungi Rumah Oishi
              </h2>
              <p className="text-xs sm:text-sm text-sumi-muted leading-relaxed">
                Suasana tenang dan santap kuliner otentik di jantung Jakarta Selatan. Kami menantikan kehadiran Anda.
              </p>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-sumi-light">
              {/* Address */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-sumi/5 border border-sumi/10">
                <MapPin className="w-5 h-5 text-vermilion shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-sumi block">Alamat Restoran</span>
                  <span>{address}</span>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-sumi/5 border border-sumi/10">
                <Clock className="w-5 h-5 text-nila shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-sumi block">Jam Operasional Setiap Hari</span>
                  <span>{hours} WIB (Pesanan Terakhir: 20:30 WIB)</span>
                </div>
              </div>

              {/* Contacts */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-sumi/5 border border-sumi/10">
                <Phone className="w-5 h-5 text-kogane shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold text-sumi block">Telepon & WhatsApp</span>
                  <div className="flex flex-col sm:flex-row gap-2 mt-1">
                    <span>{phone}</span>
                    <a
                      href={`https://wa.me/${wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chat WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Google Maps Action */}
            <a
              href="https://maps.google.com/?q=Senopati+Jakarta+Selatan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-nila hover:bg-nila-light text-washi py-3 rounded text-xs font-semibold shadow-xs transition-colors"
            >
              <Navigation className="w-4 h-4 text-kogane" />
              <span>Buka Petunjuk Arah di Google Maps</span>
            </a>

          </div>

          {/* Right Map Canvas / Simulated Card */}
          <div className="lg:col-span-7 bg-washi border border-sumi/15 rounded-2xl overflow-hidden shadow-sm relative min-h-[350px]">
            {/* Interactive Map Embed */}
            <iframe
              title="Peta Lokasi Oishi Restaurant"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15864.887295171708!2d106.80554269999999!3d-6.234460599999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f145f4484557%3A0x7dbe154695ce1478!2sSenopati%2C%20Kby.%20Baru%2C%20Kota%20Jakarta%20Selatan!5e0!3m2!1sid!2sid!4v1710000000000!5m2!1sid!2sid"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '380px' }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full grayscale-[30%] contrast-[110%]"
            ></iframe>
          </div>

        </div>

      </div>
    </section>
  );
}
