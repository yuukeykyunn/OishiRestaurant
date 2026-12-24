'use client';

import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  ShoppingBag,
  CalendarDays,
  UtensilsCrossed,
  Settings,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Power,
  Edit2,
  Save,
} from 'lucide-react';
import type { MenuItem } from '@/components/home/FeaturedSection';

interface OrderItem {
  id: number;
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
}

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

export default function AdminDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'reservations' | 'menus' | 'settings'>('orders');

  // Dashboard Data
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  // Check auth from session storage on mount
  useEffect(() => {
    const auth = sessionStorage.getItem('oishi_admin_logged');
    if (auth === 'true') {
      setIsAuthenticated(true);
      fetchDashboardData();
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === 'admin123' || pinInput === '1234') {
      setIsAuthenticated(true);
      sessionStorage.setItem('oishi_admin_logged', 'true');
      setAuthError('');
      fetchDashboardData();
    } else {
      setAuthError('PIN salah! Silakan gunakan PIN standar: admin123');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('oishi_admin_logged');
    setIsAuthenticated(false);
  };

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Orders
      const orderRes = await fetch('/api/orders');
      const orderData = await orderRes.json();
      if (orderData.orders) setOrders(orderData.orders);

      // 2. Fetch Reservations
      const resRes = await fetch('/api/reservations');
      const resData = await resRes.json();
      if (resData.reservations) setReservations(resData.reservations);

      // 3. Fetch Menus
      const menuRes = await fetch('/api/menus');
      const menuData = await menuRes.json();
      if (menuData.menus) setMenus(menuData.menus);

      // 4. Fetch Settings
      const setRes = await fetch('/api/settings');
      const setData = await setRes.json();
      if (setData.settings) setSettings(setData.settings);
    } catch (err) {
      console.error('Failed to load admin dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Action: Toggle Emergency Delivery Pause
  const handleToggleDeliveryPause = async () => {
    const currentVal = settings.is_delivery_paused === '1';
    const nextVal = currentVal ? '0' : '1';

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: {
            ...settings,
            is_delivery_paused: nextVal,
          },
        }),
      });
      if (res.ok) {
        setSettings({ ...settings, is_delivery_paused: nextVal });
        setActionNotice(
          nextVal === '1'
            ? 'Layanan pesan antar BERHASIL DIJEDA sementara!'
            : 'Layanan pesan antar TELAH DIAKTIFKAN kembali!'
        );
        setTimeout(() => setActionNotice(''), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Update Order Status
  const handleUpdateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_status: newStatus }),
      });
      if (res.ok) {
        setOrders(
          orders.map((o) =>
            o.id === orderId ? { ...o, order_status: newStatus as OrderRecord['order_status'] } : o
          )
        );
        setActionNotice(`Status pesanan #${orderId} diubah menjadi: ${newStatus}`);
        setTimeout(() => setActionNotice(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Update Reservation Status
  const handleUpdateReservationStatus = async (resId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/reservations/${resId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setReservations(
          reservations.map((r) =>
            r.id === resId ? { ...r, status: newStatus as ReservationRecord['status'] } : r
          )
        );
        setActionNotice(`Reservasi #${resId} status diubah menjadi: ${newStatus}`);
        setTimeout(() => setActionNotice(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Toggle Menu Availability
  const handleToggleMenuAvailability = async (menuId: number, currentAvailable: boolean) => {
    const nextVal = !currentAvailable;
    try {
      const res = await fetch(`/api/admin/menus/${menuId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_available: nextVal }),
      });
      if (res.ok) {
        setMenus(
          menus.map((m) => (m.id === menuId ? { ...m, is_available: nextVal } : m))
        );
        setActionNotice(`Stok menu #${menuId} berhasil diperbarui.`);
        setTimeout(() => setActionNotice(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Save Restaurant Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      });
      if (res.ok) {
        setActionNotice('Pengaturan operasional berhasil disimpan ke database!');
        setTimeout(() => setActionNotice(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // PIN Gate Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-washi flex items-center justify-center p-4">
        <div className="bg-washi-light border border-sumi/15 rounded-2xl p-8 max-w-sm w-full shadow-lg text-center space-y-6">
          <div className="w-14 h-14 bg-nila/10 border border-nila/20 rounded-full flex items-center justify-center mx-auto text-nila">
            <Lock className="w-6 h-6" />
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold text-sumi">
              Panel Manajemen Staf
            </h2>
            <p className="text-xs text-sumi-muted mt-1">
              Masukkan PIN Staf Oishi Restaurant untuk mengakses kontrol dapur dan operasional.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN (default: admin123)"
                className="w-full text-center p-3 text-sm rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila font-mono tracking-widest"
              />
            </div>

            {authError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-nila hover:bg-nila-light text-washi py-3 rounded-lg text-xs font-bold transition-all shadow-sm active:scale-95"
            >
              Masuk Dashboard
            </button>
          </form>

          <span className="text-[11px] text-sumi-muted block">
            *PIN default demonstrasi: <strong>admin123</strong>
          </span>
        </div>
      </div>
    );
  }

  const isPaused = settings.is_delivery_paused === '1';

  return (
    <div className="min-h-screen bg-washi py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Bar Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sumi/10 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-nila text-washi font-serif font-bold text-lg flex items-center justify-center">
              管理
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-sumi">
                Panel Staf Restoran Oishi
              </h1>
              <span className="text-xs text-sumi-muted">
                Terhubung langsung ke MySQL XAMPP (localhost:3306)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={isLoading}
              className="p-2 rounded-lg border border-sumi/15 hover:bg-sumi/5 text-sumi-muted hover:text-sumi text-xs flex items-center gap-1.5 transition-colors"
              title="Perbarui Data"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Power className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Global Action Toast Notification */}
        {actionNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 animate-fade-in shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{actionNotice}</span>
          </div>
        )}

        {/* Emergency Delivery Pause Bar */}
        <div
          className={`p-4 rounded-xl border-2 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all ${
            isPaused
              ? 'bg-amber-100 border-amber-400 text-amber-900'
              : 'bg-emerald-50 border-emerald-300 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle
              className={`w-6 h-6 shrink-0 ${isPaused ? 'text-amber-600 animate-pulse' : 'text-emerald-600'}`}
            />
            <div>
              <span className="font-bold text-sm block">
                {isPaused
                  ? 'Status Pesan Antar: SEDANG DIJEDA SEMENTARA'
                  : 'Status Pesan Antar: AKTIF (Menerima Pesanan)'}
              </span>
              <span className="text-xs opacity-80">
                {isPaused
                  ? 'Pelanggan tidak dapat melakukan checkout pesan antar di website hingga Anda membukanya kembali.'
                  : 'Pelanggan dapat memesan makanan dengan estimasi pengantaran reguler.'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleDeliveryPause}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold shadow-md transition-all whitespace-nowrap active:scale-95 ${
              isPaused
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
            }`}
          >
            {isPaused ? 'Buka Kembali Pesan Antar' : 'Jeda Pesan Antar Sekarang'}
          </button>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex border-b border-sumi/10 space-x-2 sm:space-x-4 overflow-x-auto no-scrollbar">
          {[
            { id: 'orders', label: 'Pesanan Antar', icon: ShoppingBag, count: orders.length },
            { id: 'reservations', label: 'Reservasi Meja', icon: CalendarDays, count: reservations.length },
            { id: 'menus', label: 'Stok & Harga Menu', icon: UtensilsCrossed, count: menus.length },
            { id: 'settings', label: 'Pengaturan Operasional', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`py-3 px-4 border-b-2 font-serif text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
                  isCurrent
                    ? 'border-nila text-nila'
                    : 'border-transparent text-sumi-muted hover:text-sumi hover:border-sumi/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-sumi/10 text-sumi font-mono">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Orders Management */}
        {activeTab === 'orders' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-sumi/10 flex justify-between items-center bg-washi">
              <h3 className="font-serif text-base font-bold text-sumi">
                Daftar Pesanan Antar Terbaru
              </h3>
              <span className="text-xs text-sumi-muted">
                Dapat dipantau di tabel <code>orders</code> via phpMyAdmin
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-sumi">
                <thead className="bg-sumi/5 border-b border-sumi/10 text-sumi-muted font-mono uppercase text-[10px]">
                  <tr>
                    <th className="p-3">No. Pesanan</th>
                    <th className="p-3">Pemesan</th>
                    <th className="p-3">Alamat & Zona</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Metode</th>
                    <th className="p-3">Status Pesanan</th>
                    <th className="p-3">Aksi Ubah Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sumi/10">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-sumi-muted">
                        Belum ada pesanan antar yang tercatat.
                      </td>
                    </tr>
                  ) : (
                    orders.map((o) => (
                      <tr key={o.id} className="hover:bg-sumi/5 transition-colors">
                        <td className="p-3 font-mono font-bold text-nila">
                          {o.order_number}
                        </td>
                        <td className="p-3">
                          <span className="font-bold block">{o.customer_name}</span>
                          <span className="text-sumi-muted text-[11px]">{o.customer_phone}</span>
                        </td>
                        <td className="p-3 max-w-xs">
                          <span className="block truncate">{o.delivery_address}</span>
                          <span className="text-[10px] text-sumi-muted font-mono">{o.delivery_area}</span>
                        </td>
                        <td className="p-3 font-mono font-bold text-vermilion">
                          Rp {Number(o.total_amount).toLocaleString('id-ID')}
                        </td>
                        <td className="p-3 uppercase text-[11px]">
                          {o.payment_method} ({o.payment_status})
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase inline-block ${
                              o.order_status === 'delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : o.order_status === 'on_delivery'
                                ? 'bg-blue-100 text-blue-800'
                                : o.order_status === 'preparing'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {o.order_status}
                          </span>
                        </td>
                        <td className="p-3">
                          <select
                            value={o.order_status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            className="p-1.5 rounded border border-sumi/20 bg-washi text-xs font-medium focus:outline-none focus:border-nila"
                          >
                            <option value="received">1. Diterima (Received)</option>
                            <option value="preparing">2. Dimasak (Preparing)</option>
                            <option value="on_delivery">3. Diantar (On Delivery)</option>
                            <option value="delivered">4. Selesai (Delivered)</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Reservations Management */}
        {activeTab === 'reservations' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-sumi/10 flex justify-between items-center bg-washi">
              <h3 className="font-serif text-base font-bold text-sumi">
                Daftar Reservasi Meja Makan
              </h3>
              <span className="text-xs text-sumi-muted">
                Tabel <code>reservations</code> di MySQL
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-sumi">
                <thead className="bg-sumi/5 border-b border-sumi/10 text-sumi-muted font-mono uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Kode Booking</th>
                    <th className="p-3">Nama Tamu</th>
                    <th className="p-3">Jadwal Tanggal & Jam</th>
                    <th className="p-3">Tamu & Meja</th>
                    <th className="p-3">Catatan</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sumi/10">
                  {reservations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-sumi-muted">
                        Belum ada reservasi meja.
                      </td>
                    </tr>
                  ) : (
                    reservations.map((r) => (
                      <tr key={r.id} className="hover:bg-sumi/5 transition-colors">
                        <td className="p-3 font-mono font-bold text-nila">
                          {r.code}
                        </td>
                        <td className="p-3">
                          <span className="font-bold block">{r.customer_name}</span>
                          <span className="text-sumi-muted text-[11px]">{r.customer_phone}</span>
                        </td>
                        <td className="p-3">
                          <span className="block font-medium">{String(r.reservation_date).slice(0, 10)}</span>
                          <span className="font-mono text-sumi-muted text-[11px]">{r.reservation_time} WIB</span>
                        </td>
                        <td className="p-3">
                          <span className="font-bold">{r.guest_count} Orang</span>
                          <span className="text-[10px] block uppercase text-sumi-muted">
                            {r.table_preference}
                          </span>
                        </td>
                        <td className="p-3 max-w-xs text-sumi-muted truncate">
                          {r.notes || '-'}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase inline-block ${
                              r.status === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : r.status === 'completed'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="p-3 space-x-1 whitespace-nowrap">
                          {r.status !== 'completed' && (
                            <button
                              onClick={() => handleUpdateReservationStatus(r.id, 'completed')}
                              className="px-2 py-1 bg-emerald-700 text-white rounded text-[10px] hover:bg-emerald-800 transition-colors"
                            >
                              Tandai Hadir
                            </button>
                          )}
                          {r.status !== 'cancelled' && (
                            <button
                              onClick={() => handleUpdateReservationStatus(r.id, 'cancelled')}
                              className="px-2 py-1 bg-rose-700 text-white rounded text-[10px] hover:bg-rose-800 transition-colors"
                            >
                              Batalkan
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Menu Stock & Availability */}
        {activeTab === 'menus' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-sumi/10 flex justify-between items-center bg-washi">
              <h3 className="font-serif text-base font-bold text-sumi">
                Kontrol Stok & Ketersediaan Menu
              </h3>
              <span className="text-xs text-sumi-muted">
                Perubahan langsung memengaruhi tampilan halaman Menu & Pesan Antar
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-sumi">
                <thead className="bg-sumi/5 border-b border-sumi/10 text-sumi-muted font-mono uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Foto</th>
                    <th className="p-3">Nama Hidangan</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3">Harga</th>
                    <th className="p-3">Status Ketersediaan</th>
                    <th className="p-3">Aksi Switch Stok</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sumi/10">
                  {menus.map((m) => (
                    <tr key={m.id} className="hover:bg-sumi/5 transition-colors">
                      <td className="p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.image_url}
                          alt={m.name_id}
                          className="w-10 h-10 rounded object-cover border border-sumi/10"
                        />
                      </td>
                      <td className="p-3">
                        <span className="font-bold block">{m.name_id}</span>
                        <span className="text-sumi-muted text-[10px] font-mono">
                          {m.name_jp} ({m.name_romaji})
                        </span>
                      </td>
                      <td className="p-3 text-sumi-muted">
                        {(m as unknown as { category_name_id?: string }).category_name_id || 'Hidangan'}
                      </td>
                      <td className="p-3 font-mono font-bold">
                        Rp {m.price.toLocaleString('id-ID')}
                      </td>
                      <td className="p-3">
                        {m.is_available ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Tersedia
                          </span>
                        ) : (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Habis (Sold Out)
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleToggleMenuAvailability(m.id, m.is_available)}
                          className={`px-3 py-1.5 rounded text-xs font-semibold shadow-xs transition-colors ${
                            m.is_available
                              ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                              : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          }`}
                        >
                          {m.is_available ? 'Set Habis (Sold Out)' : 'Set Tersedia'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Restaurant Settings */}
        {activeTab === 'settings' && (
          <div className="bg-washi-light border border-sumi/15 rounded-xl p-6 shadow-sm max-w-2xl mx-auto space-y-6">
            <h3 className="font-serif text-lg font-bold text-sumi border-b border-sumi/10 pb-3 flex items-center gap-2">
              <Settings className="w-5 h-5 text-nila" />
              <span>Pengaturan Operasional Restoran</span>
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-sumi block mb-1">
                  Jam Buka Operasional (Format: &quot;HH:MM - HH:MM&quot;)
                </label>
                <input
                  type="text"
                  value={settings.opening_hours || ''}
                  onChange={(e) => setSettings({ ...settings, opening_hours: e.target.value })}
                  placeholder="11:00 - 21:00"
                  className="w-full p-2.5 rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-sumi block mb-1">
                  Kapasitas Tamu Maksimum Per Slot Jam Reservasi
                </label>
                <input
                  type="number"
                  value={settings.max_capacity_per_slot || '30'}
                  onChange={(e) =>
                    setSettings({ ...settings, max_capacity_per_slot: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-sumi block mb-1">
                  Nomor WhatsApp Restoran (Tujuan Konfirmasi Reservasi)
                </label>
                <input
                  type="text"
                  value={settings.restaurant_whatsapp || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, restaurant_whatsapp: e.target.value })
                  }
                  placeholder="6281234567890"
                  className="w-full p-2.5 rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-sumi block mb-1">
                  Nomor Telepon Restoran
                </label>
                <input
                  type="text"
                  value={settings.restaurant_phone || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, restaurant_phone: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-sumi block mb-1">
                  Alamat Restoran
                </label>
                <textarea
                  rows={2}
                  value={settings.restaurant_address || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, restaurant_address: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg border border-sumi/20 bg-washi focus:outline-none focus:border-nila"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-nila hover:bg-nila-light text-washi px-6 py-2.5 rounded-lg font-semibold shadow-xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan ke Database</span>
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
