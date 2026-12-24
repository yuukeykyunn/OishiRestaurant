'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Utensils, CheckCircle2, MessageCircle, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const TIME_SLOTS = [
  '11:00:00',
  '12:00:00',
  '13:00:00',
  '14:00:00',
  '17:00:00',
  '18:00:00',
  '19:00:00',
  '20:00:00',
];

interface SlotUsageData {
  date: string;
  maxCapacity: number;
  slotUsage: Record<string, number>;
}

export default function ReservationWizard() {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('18:00:00');
  const [guestCount, setGuestCount] = useState(2);
  const [tablePreference, setTablePreference] = useState<'standard' | 'tatami' | 'counter'>('standard');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  
  const [slotData, setSlotData] = useState<SlotUsageData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successResult, setSuccessResult] = useState<{
    code: string;
    whatsapp_url: string;
  } | null>(null);

  // Fetch slot availability whenever date changes
  useEffect(() => {
    if (!date) return;
    fetch(`/api/reservations?date=${date}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.maxCapacity) setSlotData(data);
      })
      .catch((err) => console.error('Error fetching slots', err));
  }, [date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          reservation_date: date,
          reservation_time: time,
          guest_count: guestCount,
          table_preference: tablePreference,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat reservasi.');
      }

      setSuccessResult({
        code: data.code,
        whatsapp_url: data.whatsapp_url,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan sistem.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successResult) {
    return (
      <div className="bg-washi-light border-2 border-nila/20 rounded-2xl p-6 sm:p-10 shadow-lg text-center space-y-6 max-w-xl mx-auto animate-fade-in">
        <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold tracking-widest text-kogane uppercase font-serif">
            — 予約完了 · RESERVASI DITERIMA —
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-sumi">
            {t('reservation.successTitle', 'Reservasi Anda Berhasil!')}
          </h3>
          <p className="text-xs sm:text-sm text-sumi-muted">
            Data reservasi Anda telah tercatat aman di sistem kami. Silakan simpan kode booking berikut:
          </p>
        </div>

        {/* Code Box */}
        <div className="bg-washi border-2 border-dashed border-sumi/25 p-4 rounded-xl">
          <span className="text-xs text-sumi-muted block uppercase tracking-wider font-semibold">
            {t('reservation.bookingCode', 'Kode Reservasi')}
          </span>
          <span className="font-mono text-2xl sm:text-3xl font-bold text-vermilion tracking-wider select-all">
            {successResult.code}
          </span>
        </div>

        {/* Booking Summary */}
        <div className="bg-sumi/5 rounded-lg p-4 text-xs text-left space-y-1.5 text-sumi-light">
          <div className="flex justify-between">
            <span className="text-sumi-muted">Nama:</span>
            <span className="font-bold text-sumi">{customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sumi-muted">Jadwal:</span>
            <span className="font-bold text-sumi">{date} pukul {time.slice(0, 5)} WIB</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sumi-muted">Tamu & Area:</span>
            <span className="font-bold text-sumi">{guestCount} Orang ({tablePreference.toUpperCase()})</span>
          </div>
        </div>

        {/* WhatsApp Button */}
        <div className="space-y-3 pt-2">
          <a
            href={successResult.whatsapp_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-lg text-sm shadow-md hover:shadow-lg transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{t('reservation.sendWa', 'Kirim Konfirmasi ke WhatsApp Restoran')}</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setSuccessResult(null);
              setStep(1);
            }}
            className="text-xs text-sumi-muted hover:text-sumi underline block mx-auto"
          >
            Buat Reservasi Baru Lainnya
          </button>
        </div>
      </div>
    );
  }

  const maxCap = slotData?.maxCapacity || 30;

  return (
    <div className="bg-washi-light border border-sumi/15 rounded-2xl p-6 sm:p-10 shadow-sm max-w-2xl mx-auto space-y-8">
      
      {/* Steps Indicator */}
      <div className="flex items-center justify-between border-b border-sumi/10 pb-4 text-xs sm:text-sm font-semibold">
        <span className={step === 1 ? 'text-vermilion font-bold' : 'text-sumi-muted'}>
          {t('reservation.step1', '1. Tanggal & Jam')}
        </span>
        <span className="text-sumi-muted">→</span>
        <span className={step === 2 ? 'text-vermilion font-bold' : 'text-sumi-muted'}>
          {t('reservation.step2', '2. Meja & Tamu')}
        </span>
        <span className="text-sumi-muted">→</span>
        <span className={step === 3 ? 'text-vermilion font-bold' : 'text-sumi-muted'}>
          {t('reservation.step3', '3. Data Pemesan')}
        </span>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: Date & Time Slot */}
      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <div className="space-y-2">
            <label className="text-sm font-bold text-sumi flex items-center gap-2">
              <Calendar className="w-4 h-4 text-nila" />
              <span>{t('reservation.selectDate', 'Pilih Tanggal Kedatangan')}</span>
            </label>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 rounded-lg border border-sumi/20 bg-washi text-sumi text-sm font-mono focus:outline-none focus:border-nila"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-sumi flex items-center gap-2">
              <Clock className="w-4 h-4 text-nila" />
              <span>{t('reservation.selectTime', 'Pilih Jam Kedatangan')}</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {TIME_SLOTS.map((slot) => {
                const booked = slotData?.slotUsage[slot] || 0;
                const isFull = booked >= maxCap;
                const isLimited = booked >= maxCap * 0.7 && !isFull;
                const isSelected = time === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isFull}
                    onClick={() => setTime(slot)}
                    className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-nila bg-nila text-washi shadow-sm'
                        : isFull
                        ? 'border-sumi/10 bg-sumi/5 text-sumi-muted/50 cursor-not-allowed'
                        : 'border-sumi/20 bg-washi hover:border-nila text-sumi'
                    }`}
                  >
                    <span className="font-mono font-bold text-sm">
                      {slot.slice(0, 5)}
                    </span>
                    <span className="text-[10px] mt-1 font-sans">
                      {isFull
                        ? t('reservation.slotFull', 'Penuh')
                        : isLimited
                        ? t('reservation.slotLimited', 'Sisa Sedikit')
                        : t('reservation.slotAvailable', 'Tersedia')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 bg-nila hover:bg-nila-light text-washi px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              <span>Lanjut</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Guests & Seating Preference */}
      {step === 2 && (
        <div className="space-y-6 animate-fade-in">
          <div className="space-y-2">
            <label className="text-sm font-bold text-sumi flex items-center gap-2">
              <Users className="w-4 h-4 text-nila" />
              <span>{t('reservation.guestCount', 'Jumlah Tamu')} (1 — 10 Orang)</span>
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setGuestCount(num)}
                  className={`w-11 h-11 rounded-lg border text-sm font-mono font-bold transition-all ${
                    guestCount === num
                      ? 'bg-nila text-washi border-nila shadow-xs'
                      : 'bg-washi text-sumi border-sumi/20 hover:border-nila'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Table Preference */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-sumi flex items-center gap-2">
              <Utensils className="w-4 h-4 text-nila" />
              <span>{t('reservation.tablePreference', 'Pilihan Area Meja')}</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'standard', name: 'Meja Reguler', desc: 'Meja kayu alami ruang tengah yang hangat' },
                { id: 'tatami', name: 'Ruang Tatami', desc: 'Lesehan tradisional Jepang beralas tikar tatami' },
                { id: 'counter', name: 'Counter Bar', desc: 'Duduk langsung di hadapan koki yang memasak' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTablePreference(opt.id as 'standard' | 'tatami' | 'counter')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    tablePreference === opt.id
                      ? 'border-nila bg-nila/10 shadow-xs'
                      : 'border-sumi/15 bg-washi hover:border-sumi/30'
                  }`}
                >
                  <span className="font-serif font-bold text-sm text-sumi block">
                    {opt.name}
                  </span>
                  <span className="text-[11px] text-sumi-muted mt-1 block leading-relaxed">
                    {opt.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-sumi-muted hover:text-sumi text-sm font-medium px-4 py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 bg-nila hover:bg-nila-light text-washi px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              <span>Lanjut</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Customer Information */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
          <div>
            <label className="text-xs font-bold text-sumi block mb-1">
              {t('reservation.name', 'Nama Lengkap')} *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Contoh: Rizky Rahmad"
              className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-sumi block mb-1">
                {t('reservation.phone', 'Nomor WhatsApp / HP')} *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="08123456789"
                className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-sumi block mb-1">
                {t('reservation.email', 'Alamat Email')} *
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-sumi block mb-1">
              {t('reservation.notes', 'Catatan Khusus / Alergi (Opsional)')}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: ulang tahun keluarga, bawa balita, alergi udang..."
              className="w-full p-2.5 text-xs rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
            />
          </div>

          <div className="pt-4 flex justify-between items-center">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 text-sumi-muted hover:text-sumi text-sm font-medium px-4 py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-vermilion hover:bg-vermilion-hover text-washi px-8 py-3 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? 'Memproses...' : t('reservation.submit', 'Konfirmasi Reservasi Meja')}
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
