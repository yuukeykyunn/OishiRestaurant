'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, ArrowLeft, ArrowRight, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import CheckoutForm, { CheckoutFormData, DELIVERY_ZONES } from '@/components/delivery/CheckoutForm';
import PaymentModal from '@/components/delivery/PaymentModal';

export default function DeliveryCheckoutPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { items, subtotal, clearCart } = useCart();

  const [formData, setFormData] = useState<CheckoutFormData>({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    deliveryAddress: '',
    deliveryZone: 'zone1',
    notes: '',
  });

  const [isDeliveryPaused, setIsDeliveryPaused] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('qris');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch settings to check emergency pause
  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.isDeliveryPaused !== undefined) {
          setIsDeliveryPaused(data.isDeliveryPaused);
        }
      })
      .catch((err) => console.error('Error fetching settings', err));
  }, []);

  const selectedZoneObj = DELIVERY_ZONES.find((z) => z.id === formData.deliveryZone) || DELIVERY_ZONES[0];
  const deliveryFee = selectedZoneObj.fee;
  const totalAmount = subtotal + deliveryFee;

  const handleSimulatePaymentSuccess = async () => {
    setErrorMessage('');
    setIsProcessing(true);

    try {
      const orderPayload = {
        customer_name: formData.customerName,
        customer_phone: formData.customerPhone,
        customer_email: formData.customerEmail,
        delivery_address: formData.deliveryAddress,
        delivery_area: selectedZoneObj.label,
        delivery_fee: deliveryFee,
        payment_method: paymentMethod,
        notes: formData.notes,
        items: items.map((item) => ({
          menu_id: item.id,
          menu_name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat pesanan.');
      }

      // Clear cart
      clearCart();
      setIsPaymentModalOpen(false);

      // Redirect to live order tracking page
      router.push(`/pesan-antar/status/${data.order_number}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kegagalan sistem pembayaran.';
      setErrorMessage(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-washi py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-sumi/10 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-kogane tracking-widest uppercase font-serif">
              <span>— 出前 · PESAN ANTAR MAKANAN —</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-sumi mt-1">
              {t('delivery.title', 'Pesan Antar Makanan')}
            </h1>
            <p className="text-xs sm:text-sm text-sumi-muted mt-1">
              {t('delivery.subtitle', 'Hidangan hangat Oishi diantar langsung ke depan pintu Anda oleh kurir restoran.')}
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-nila hover:text-vermilion transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Menu Digital</span>
          </Link>
        </div>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-washi-light border border-sumi/15 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-sumi/5 flex items-center justify-center text-sumi-muted mx-auto">
              <ShoppingBag className="w-8 h-8 opacity-40" />
            </div>
            <h2 className="font-serif text-xl font-bold text-sumi">
              Keranjang Pesanan Anda Kosong
            </h2>
            <p className="text-xs text-sumi-muted leading-relaxed">
              Silakan pilih ramen, sushi, donburi, atau minuman segar kami dari menu digital sebelum melakukan checkout pesan antar.
            </p>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 bg-nila hover:bg-nila-light text-washi text-xs font-semibold px-6 py-3 rounded-lg shadow-sm transition-colors"
            >
              <span>Jelajahi Menu Digital</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          /* Checkout Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left 7 Cols: Recipient Form */}
            <div className="lg:col-span-7">
              <CheckoutForm
                formData={formData}
                setFormData={setFormData}
                isDeliveryPaused={isDeliveryPaused}
                onProceedToPayment={() => setIsPaymentModalOpen(true)}
                disabled={items.length === 0}
              />
            </div>

            {/* Right 5 Cols: Order Summary Receipt */}
            <div className="lg:col-span-5 bg-washi-light border border-sumi/15 rounded-2xl p-6 shadow-sm space-y-6 sticky top-28">
              <h3 className="font-serif text-lg font-bold text-sumi border-b border-sumi/10 pb-3 flex items-center justify-between">
                <span>Ringkasan Pesanan</span>
                <span className="text-xs font-sans text-sumi-muted font-normal">
                  ({items.reduce((acc, curr) => acc + curr.quantity, 0)} item)
                </span>
              </h3>

              {/* Items List */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-xs">
                    <div className="flex-1 pr-3 truncate">
                      <span className="font-bold text-sumi">{item.name}</span>
                      <span className="text-sumi-muted ml-2">x{item.quantity}</span>
                      {item.notes && (
                        <p className="text-[10px] text-sumi-muted italic truncate">
                          &quot;{item.notes}&quot;
                        </p>
                      )}
                    </div>
                    <span className="font-mono font-semibold text-sumi shrink-0">
                      Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals Breakdown */}
              <div className="border-t border-sumi/10 pt-4 space-y-2 text-xs text-sumi">
                <div className="flex justify-between">
                  <span className="text-sumi-muted">{t('delivery.subtotal', 'Subtotal Hidangan')}</span>
                  <span className="font-mono font-semibold">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sumi-muted">
                    {t('delivery.deliveryFee', 'Ongkos Kirim')} ({selectedZoneObj.label.split(' ')[0]} {selectedZoneObj.label.split(' ')[1]})
                  </span>
                  <span className="font-mono font-semibold">
                    Rp {deliveryFee.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="border-t border-sumi/10 pt-3 flex justify-between items-center text-sm font-bold">
                  <span className="font-serif text-sumi text-base">{t('delivery.total', 'Total Pembayaran')}</span>
                  <span className="font-mono text-lg text-vermilion font-bold">
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Badges Guarantee */}
              <div className="p-3 bg-sumi/5 rounded-lg space-y-1.5 text-[11px] text-sumi-muted">
                <div className="flex items-center gap-1.5 text-sumi">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="font-semibold">Kemasan Hangat & Higienis</span>
                </div>
                <p className="leading-relaxed">
                  Semua makanan dikemas menggunakan wadah ramah lingkungan dengan pemisah kuah kaldu agar tidak tumpah dan tetap renyah.
                </p>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        totalAmount={totalAmount}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        onSimulateSuccess={handleSimulatePaymentSuccess}
        isProcessing={isProcessing}
        errorMessage={errorMessage}
      />
    </div>
  );
}
