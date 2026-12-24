'use client';

import React, { useState, useEffect } from 'react';
import { X, QrCode, CreditCard, Banknote, ShieldCheck, CheckCircle2, AlertCircle, Timer } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  paymentMethod: string;
  setPaymentMethod: (method: string) => void;
  onSimulateSuccess: () => Promise<void>;
  isProcessing: boolean;
  errorMessage?: string;
}

export default function PaymentModal({
  isOpen,
  onClose,
  totalAmount,
  paymentMethod,
  setPaymentMethod,
  onSimulateSuccess,
  isProcessing,
  errorMessage,
}: PaymentModalProps) {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState(900); // 15 mins in seconds

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-sumi/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-washi rounded-2xl border border-sumi/20 shadow-2xl max-w-md w-full overflow-hidden z-10 animate-fade-in my-8 p-6 space-y-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-sumi/10 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-serif text-lg font-bold text-sumi">
              {t('delivery.paymentMethod', 'Metode Pembayaran')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-sumi-muted hover:text-sumi hover:bg-sumi/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Payment Methods Selection */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'qris', label: 'QRIS', icon: QrCode },
            { id: 'transfer', label: 'Transfer VA', icon: CreditCard },
            { id: 'cod', label: 'Tunai (COD)', icon: Banknote },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = paymentMethod === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPaymentMethod(item.id)}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                  isSelected
                    ? 'border-nila bg-nila/10 shadow-xs text-nila font-bold'
                    : 'border-sumi/15 bg-washi-light hover:border-sumi/30 text-sumi'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px]">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Payment Amount Display */}
        <div className="bg-sumi/5 rounded-xl p-4 text-center">
          <span className="text-xs text-sumi-muted block uppercase tracking-wider font-semibold">
            {t('delivery.total', 'Total Tagihan')}
          </span>
          <span className="font-serif text-2xl sm:text-3xl font-bold text-sumi font-mono">
            Rp {totalAmount.toLocaleString('id-ID')}
          </span>
        </div>

        {/* Method Detail Display */}
        {paymentMethod === 'qris' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl p-4 flex flex-col items-center text-center space-y-3">
            <div className="flex items-center gap-1.5 text-xs text-sumi-muted">
              <Timer className="w-3.5 h-3.5 text-vermilion" />
              <span>Selesaikan dalam:</span>
              <span className="font-mono font-bold text-vermilion">{timerStr}</span>
            </div>

            {/* Generated QR Code Canvas */}
            <div className="bg-white p-3 rounded-lg border border-sumi/15 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=OISHI-RESTAURANT-PAYMENT-SIMULATION"
                alt="QRIS Oishi Restaurant"
                className="w-40 h-40 object-contain mx-auto"
              />
            </div>

            <span className="text-[11px] text-sumi-muted">
              Mendukung GoPay, OVO, ShopeePay, BCA, Mandiri, Dana, & seluruh aplikasi QRIS nasional.
            </span>
          </div>
        )}

        {paymentMethod === 'transfer' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl p-4 text-xs space-y-2 text-sumi">
            <div className="flex justify-between items-center pb-2 border-b border-sumi/10">
              <span className="text-sumi-muted">Bank:</span>
              <span className="font-bold">BCA Virtual Account</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-sumi/10">
              <span className="text-sumi-muted">Nomor Rekening:</span>
              <span className="font-mono font-bold text-nila text-sm">8077 1234 5678 9000</span>
            </div>
            <p className="text-[11px] text-sumi-muted leading-relaxed">
              Verifikasi transfer otomatis terdeteksi dalam 1 menit tanpa perlu mengunggah bukti transfer.
            </p>
          </div>
        )}

        {paymentMethod === 'cod' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl p-4 text-xs text-sumi-muted space-y-1">
            <p className="font-semibold text-sumi">Bayar Tunai di Tempat (COD):</p>
            <p className="text-[11px] leading-relaxed">
              Siapkan uang pas sebesar <strong className="text-sumi">Rp {totalAmount.toLocaleString('id-ID')}</strong> kepada kurir Oishi saat pesanan tiba di alamat Anda.
            </p>
          </div>
        )}

        {/* Action Button: Simulate Payment Confirmation */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onSimulateSuccess}
            className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isProcessing
                ? 'Memproses Pesanan...'
                : t('delivery.paySuccess', 'Simulasikan Pembayaran Berhasil')}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full text-center text-xs text-sumi-muted hover:text-sumi py-1"
          >
            Batalkan & Kembali
          </button>
        </div>

      </div>
    </div>
  );
}
