'use client';

import React, { useState } from 'react';
import { Search, Calendar, Clock, Users, Utensils, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface ReservationRecord {
  id: number;
  code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  table_preference: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

export default function ReservationLookup() {
  const { t } = useLanguage();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reservation, setReservation] = useState<ReservationRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsLoading(true);
    setErrorMessage('');
    setActionSuccess('');

    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(code.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Reservasi tidak ditemukan.');
      }
      setReservation(data.reservation);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mencari reservasi.';
      setErrorMessage(msg);
      setReservation(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!reservation) return;
    const confirm = window.confirm(t('reservation.cancelConfirm', 'Apakah Anda yakin ingin membatalkan reservasi ini?'));
    if (!confirm) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(reservation.code)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membatalkan reservasi.');
      }
      setActionSuccess('Reservasi berhasil dibatalkan.');
      setReservation({ ...reservation, status: 'cancelled' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membatalkan reservasi.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-washi-light border border-sumi/15 rounded-2xl p-6 sm:p-10 shadow-sm max-w-xl mx-auto space-y-6">
      
      <div className="text-center space-y-1">
        <h3 className="font-serif text-xl font-bold text-sumi">
          {t('reservation.tabLookup', 'Cek Status Reservasi Anda')}
        </h3>
        <p className="text-xs text-sumi-muted">
          Masukkan kode booking unik yang Anda dapatkan saat reservasi (misal: OISHI-RES-...)
        </p>
      </div>

      <form onSubmit={handleLookup} className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t('reservation.lookupPlaceholder', 'Masukkan Kode Reservasi...')}
          className="flex-1 p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila uppercase font-mono"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="bg-nila hover:bg-nila-light text-washi text-xs font-semibold px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <Search className="w-3.5 h-3.5" />
          <span>{isLoading ? 'Mencari...' : t('reservation.btnLookup', 'Cari')}</span>
        </button>
      </form>

      {errorMessage && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {reservation && (
        <div className="bg-washi border border-sumi/15 rounded-xl p-5 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between border-b border-sumi/10 pb-3">
            <div>
              <span className="text-[10px] text-sumi-muted block uppercase">Kode Booking</span>
              <span className="font-mono text-base font-bold text-sumi">{reservation.code}</span>
            </div>
            <div>
              {reservation.status === 'confirmed' && (
                <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Terkonfirmasi</span>
                </span>
              )}
              {reservation.status === 'cancelled' && (
                <span className="bg-rose-100 text-rose-800 border border-rose-300 text-xs px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>{t('reservation.cancelledStatus', 'Dibatalkan')}</span>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs text-sumi-light">
            <div>
              <span className="text-sumi-muted block">Nama Pemesan:</span>
              <span className="font-bold text-sumi">{reservation.customer_name}</span>
            </div>
            <div>
              <span className="text-sumi-muted block">WhatsApp:</span>
              <span className="font-bold text-sumi">{reservation.customer_phone}</span>
            </div>
            <div>
              <span className="text-sumi-muted block">Jadwal Tanggal:</span>
              <span className="font-bold text-sumi">{String(reservation.reservation_date).slice(0, 10)}</span>
            </div>
            <div>
              <span className="text-sumi-muted block">Waktu:</span>
              <span className="font-bold text-sumi">{reservation.reservation_time} WIB</span>
            </div>
            <div>
              <span className="text-sumi-muted block">Jumlah Tamu:</span>
              <span className="font-bold text-sumi">{reservation.guest_count} Orang</span>
            </div>
            <div>
              <span className="text-sumi-muted block">Area Meja:</span>
              <span className="font-bold text-sumi uppercase">{reservation.table_preference}</span>
            </div>
          </div>

          {reservation.notes && (
            <div className="text-xs bg-sumi/5 p-2.5 rounded text-sumi-muted">
              <span className="font-semibold block text-sumi">Catatan:</span>
              <span>{reservation.notes}</span>
            </div>
          )}

          {reservation.status === 'confirmed' && (
            <div className="pt-2 border-t border-sumi/10">
              <button
                type="button"
                onClick={handleCancel}
                className="w-full text-center text-xs font-semibold text-rose-700 hover:text-rose-900 hover:underline py-2"
              >
                {t('reservation.btnCancel', 'Batalkan Reservasi Meja Ini')}
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
