'use client';

import React from 'react';
import { MapPin, Phone, User, Mail, MessageSquare, AlertTriangle, Truck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export interface CheckoutFormData {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryZone: 'zone1' | 'zone2' | 'zone3';
  notes: string;
}

interface CheckoutFormProps {
  formData: CheckoutFormData;
  setFormData: React.Dispatch<React.SetStateAction<CheckoutFormData>>;
  isDeliveryPaused: boolean;
  onProceedToPayment: () => void;
  disabled: boolean;
}

export const DELIVERY_ZONES = [
  {
    id: 'zone1' as const,
    label: 'Zona 1 (Radius < 3 km)',
    fee: 10000,
    desc: 'Area terdekat (Senopati, SCBD, Gunawarman)',
  },
  {
    id: 'zone2' as const,
    label: 'Zona 2 (Radius 3 — 6 km)',
    fee: 18000,
    desc: 'Area menengah (Kebayoran Baru, Blok M, Gandaria, Sudirman)',
  },
  {
    id: 'zone3' as const,
    label: 'Zona 3 (Radius 6 — 10 km)',
    fee: 25000,
    desc: 'Area jangkauan jauh (Pondok Indah, Kemang, Kuningan, Tebet)',
  },
];

export default function CheckoutForm({
  formData,
  setFormData,
  isDeliveryPaused,
  onProceedToPayment,
  disabled,
}: CheckoutFormProps) {
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDeliveryPaused || disabled) return;
    onProceedToPayment();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* Emergency Delivery Paused Notice */}
      {isDeliveryPaused && (
        <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">
              Pemberitahuan: Pesan Antar Sedang Dijeda
            </span>
            <span>
              {t(
                'delivery.pausedAlert',
                'Layanan pesan antar saat ini sedang dijeda sementara oleh pihak restoran karena jam sibuk atau cuaca ekstrem.'
              )}
            </span>
          </div>
        </div>
      )}

      {/* Recipient Details */}
      <div className="bg-washi-light border border-sumi/15 rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-sumi flex items-center gap-2">
          <User className="w-4 h-4 text-nila" />
          <span>Informasi Penerima</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-sumi block mb-1">
              Nama Lengkap Penerima *
            </label>
            <input
              type="text"
              required
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              placeholder="Contoh: Budi Santoso"
              className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-sumi block mb-1">
              Nomor WhatsApp Penerima *
            </label>
            <input
              type="tel"
              required
              value={formData.customerPhone}
              onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
              placeholder="081234567890"
              className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-sumi block mb-1">
            Alamat Email (Opsional)
          </label>
          <input
            type="email"
            value={formData.customerEmail}
            onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
            placeholder="nama@email.com"
            className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
          />
        </div>
      </div>

      {/* Delivery Zone & Address */}
      <div className="bg-washi-light border border-sumi/15 rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-sumi flex items-center gap-2">
          <Truck className="w-4 h-4 text-vermilion" />
          <span>{t('delivery.deliveryZone', 'Zona & Alamat Pengantaran')}</span>
        </h3>

        {/* Predefined Zones */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-sumi block">
            Pilih Jangkauan Jarak Pengantaran *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {DELIVERY_ZONES.map((zone) => {
              const isSelected = formData.deliveryZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, deliveryZone: zone.id })}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    isSelected
                      ? 'border-vermilion bg-vermilion/10 shadow-xs'
                      : 'border-sumi/15 bg-washi hover:border-sumi/30'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-serif font-bold text-xs text-sumi">
                      {zone.label.split(' ')[0]} {zone.label.split(' ')[1]}
                    </span>
                    <span className="font-mono text-xs font-bold text-vermilion">
                      Rp {zone.fee.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <span className="text-[10px] text-sumi-muted mt-1 block">
                    {zone.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Full Delivery Address */}
        <div>
          <label className="text-xs font-semibold text-sumi block mb-1">
            {t('delivery.address', 'Alamat Lengkap Pengantaran')} *
          </label>
          <textarea
            required
            rows={2}
            value={formData.deliveryAddress}
            onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
            placeholder={t(
              'delivery.addressPlaceholder',
              'Nama jalan, nomor rumah/gedung, lantai/unit, patokan gerbang...'
            )}
            className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
          />
        </div>

        {/* Notes for Driver */}
        <div>
          <label className="text-xs font-semibold text-sumi block mb-1">
            {t('delivery.notes', 'Catatan Tambahan untuk Dapur / Kurir')}
          </label>
          <input
            type="text"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Contoh: tolong titipkan di resepsionis lobi..."
            className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isDeliveryPaused || disabled}
        className="w-full bg-vermilion hover:bg-vermilion-hover text-washi py-3.5 px-4 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isDeliveryPaused
          ? 'Layanan Pesan Antar Sedang Dijeda'
          : t('delivery.btnPay', 'Lanjutkan ke Pembayaran')}
      </button>

    </form>
  );
}
