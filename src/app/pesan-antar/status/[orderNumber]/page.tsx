'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Truck, ChefHat, MapPin, Phone, MessageCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface OrderItem {
  id: number;
  menu_id: number;
  menu_name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface OrderRecord {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_address: string;
  delivery_area: string;
  delivery_fee: number;
  subtotal: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_status: 'received' | 'preparing' | 'on_delivery' | 'delivered';
  notes: string;
  created_at: string;
  items: OrderItem[];
}

const STATUS_STEPS = [
  {
    key: 'received',
    label_id: 'Pesanan Diterima',
    label_jp: '注文受領',
    desc: 'Pesanan telah masuk ke sistem dapur Oishi',
    icon: CheckCircle2,
  },
  {
    key: 'preparing',
    label_id: 'Sedang Dimasak',
    label_jp: '調理中',
    desc: 'Koki sedang meracik hidangan segar untuk Anda',
    icon: ChefHat,
  },
  {
    key: 'on_delivery',
    label_id: 'Dalam Pengantaran',
    label_jp: '配達中',
    desc: 'Kurir Oishi sedang menuju ke lokasi pengantaran',
    icon: Truck,
  },
  {
    key: 'delivered',
    label_id: 'Tiba di Tujuan',
    label_jp: '配達完了',
    desc: 'Hidangan telah berhasil diantarkan ke tujuan',
    icon: CheckCircle2,
  },
];

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = use(params);
  const { t } = useLanguage();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${orderNumber}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Pesanan tidak ditemukan.');
      }
      setOrder(data.order);
      setError('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat status pesanan.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // Poll status every 5 seconds for live real-time updates
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [orderNumber]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-washi py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-nila border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-sumi-muted">Memuat data pelacakan pesanan...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-washi py-20 px-4 text-center space-y-4 max-w-md mx-auto">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="font-serif text-xl font-bold text-sumi">Pesanan Tidak Ditemukan</h2>
        <p className="text-xs text-sumi-muted">{error}</p>
        <Link
          href="/pesan-antar"
          className="inline-flex items-center gap-1.5 text-xs text-nila font-semibold hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Pesan Antar</span>
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.order_status);

  return (
    <div className="min-h-screen bg-washi py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-sumi/10 pb-4 gap-3">
          <div>
            <span className="text-[10px] tracking-widest uppercase font-serif text-kogane font-bold">
              — 配達状況 · PELACAK PESANAN —
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sumi mt-0.5">
              Status Pengantaran Pesanan
            </h1>
          </div>

          <div className="bg-washi-light border border-sumi/15 px-3.5 py-1.5 rounded-lg flex items-center gap-2">
            <span className="text-xs text-sumi-muted font-medium">No. Pesanan:</span>
            <span className="font-mono text-xs font-bold text-vermilion select-all">
              {order.order_number}
            </span>
          </div>
        </div>

        {/* Stepper Card */}
        <div className="bg-washi-light border border-sumi/15 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-sumi">
              Tahapan Pemesanan
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Memperbarui Otomatis (Live)</span>
            </div>
          </div>

          {/* Stepper visualization */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            {STATUS_STEPS.map((step, idx) => {
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              const Icon = step.icon;

              return (
                <div
                  key={step.key}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                    isCurrent
                      ? 'border-nila bg-nila/10 shadow-xs'
                      : isPast
                      ? 'border-emerald-300 bg-emerald-50/50 text-sumi'
                      : 'border-sumi/10 bg-washi text-sumi-muted/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold opacity-60">
                      0{idx + 1}
                    </span>
                    <Icon
                      className={`w-5 h-5 ${
                        isCurrent
                          ? 'text-nila animate-bounce'
                          : isPast
                          ? 'text-emerald-600'
                          : 'text-sumi-muted'
                      }`}
                    />
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-serif text-kogane block">
                      {step.label_jp}
                    </span>
                    <h3 className="font-serif text-sm font-bold text-sumi mt-0.5">
                      {step.label_id}
                    </h3>
                    <p className="text-[11px] text-sumi-muted mt-1 leading-snug">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Details & Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          
          {/* Left: Destination & Customer */}
          <div className="bg-washi-light border border-sumi/15 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-base font-bold text-sumi border-b border-sumi/10 pb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-vermilion" />
              <span>Detail Pengantaran</span>
            </h3>

            <div className="space-y-3 text-xs text-sumi-light">
              <div>
                <span className="text-sumi-muted block">Nama Penerima:</span>
                <span className="font-bold text-sumi text-sm">{order.customer_name}</span>
              </div>

              <div>
                <span className="text-sumi-muted block">Nomor WhatsApp:</span>
                <span className="font-bold text-sumi">{order.customer_phone}</span>
              </div>

              <div>
                <span className="text-sumi-muted block">Alamat Pengantaran:</span>
                <span className="font-medium text-sumi leading-relaxed">{order.delivery_address}</span>
              </div>

              <div>
                <span className="text-sumi-muted block">Area / Jarak:</span>
                <span className="font-medium text-sumi">{order.delivery_area}</span>
              </div>

              {order.notes && (
                <div className="p-2.5 rounded bg-sumi/5 text-sumi-muted">
                  <span className="font-bold text-sumi block">Catatan Tambahan:</span>
                  <span>{order.notes}</span>
                </div>
              )}
            </div>

            {/* WhatsApp Assistance Button */}
            <div className="pt-2 border-t border-sumi/10">
              <a
                href={`https://wa.me/6281234567890?text=${encodeURIComponent(
                  `Halo Oishi Restaurant, saya ingin menanyakan pesanan saya dengan nomor ${order.order_number}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2.5 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hubungi Bantuan via WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Items Receipt */}
          <div className="bg-washi-light border border-sumi/15 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-base font-bold text-sumi border-b border-sumi/10 pb-3">
              Rincian Pembayaran
            </h3>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-xs">
                  <div className="flex-1 pr-2 truncate">
                    <span className="font-bold text-sumi">{item.menu_name}</span>
                    <span className="text-sumi-muted ml-2">x{item.quantity}</span>
                  </div>
                  <span className="font-mono font-semibold text-sumi shrink-0">
                    Rp {Number(item.subtotal).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-sumi/10 pt-3 space-y-2 text-xs text-sumi">
              <div className="flex justify-between">
                <span className="text-sumi-muted">Subtotal Hidangan</span>
                <span className="font-mono font-semibold">
                  Rp {Number(order.subtotal).toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sumi-muted">Ongkos Kirim Kurir</span>
                <span className="font-mono font-semibold">
                  Rp {Number(order.delivery_fee).toLocaleString('id-ID')}
                </span>
              </div>
              <div className="border-t border-sumi/10 pt-2 flex justify-between items-center text-sm font-bold">
                <span className="font-serif text-sumi">Total Dibayar</span>
                <span className="font-mono text-base text-vermilion">
                  Rp {Number(order.total_amount).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/menu"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-nila hover:bg-nila-light text-washi text-xs font-semibold py-2.5 rounded-lg transition-colors"
              >
                <span>Pesan Hidangan Lainnya</span>
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
