import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ShoppingBag, MapPin, Truck, CreditCard, CheckCircle2, ShieldCheck, ArrowRight, AlertCircle, Info, QrCode } from 'lucide-react';
import { formatRupiah } from '../utils/formatter';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import PaymentUploadModal from '../components/PaymentUploadModal';

export default function CheckoutPage({ onOrderSuccess, onOpenAuth }) {
  const { cartItems, subtotal, appliedPromo, discountAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    recipient_name: user?.name || '',
    recipient_phone: user?.phone || '087764928528',
    kecamatan: 'Gunungpati',
    address: user?.address || '',
    notes: '',
    shipping_method: 'Ambil Di Tempat',
    payment_method: 'E-Wallet QRIS (All Payment)',
  });

  const [createdOrder, setCreatedOrder] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const shippingCost = 0; // Pickup Only (Gratis)
  const grandTotal = Math.max(0, subtotal + shippingCost - discountAmount);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!user) {
      addToast('Silakan masuk ke akun Anda terlebih dahulu untuk membuat pesanan.', 'info');
      onOpenAuth();
      return;
    }

    if (!formData.recipient_name || !formData.recipient_phone) {
      addToast('Mohon isi nama lengkap dan nomor telepon / WhatsApp wajib.', 'error');
      return;
    }

    if (cartItems.length === 0) {
      addToast('Keranjang Anda kosong.', 'error');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        items: cartItems,
        recipient_name: formData.recipient_name,
        recipient_phone: formData.recipient_phone,
        kecamatan: formData.kecamatan || 'Gunungpati',
        address: formData.address ? `${formData.address}, Kota Semarang` : 'Ambil Mandiri di Outlet Sukorejo, Gunungpati',
        shipping_method: 'Ambil Di Tempat (Pickup Only)',
        payment_method: 'E-Wallet QRIS (All Payment)',
        notes: formData.notes || '',
        promo_code: appliedPromo?.code || '',
        shipping_cost: 0,
        discount_amount: discountAmount,
      };

      const res = await api.createOrder(payload);
      setCreatedOrder(res.order);

      // Trigger Confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      addToast(res.message, 'success');
      clearCart();

      // Open QRIS payment upload modal
      setShowPaymentModal(true);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !createdOrder) {
    return (
      <div className="max-w-md mx-auto my-16 text-center bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center text-3xl mx-auto">
          🛒
        </div>
        <h2 className="text-xl font-bold text-slate-800">Keranjang Belanja Kosong</h2>
        <p className="text-xs text-slate-500">Pilih menu favoritmu terlebih dahulu sebelum melakukan checkout.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Title */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900">Form Checkout Pesanan</h1>
        <p className="text-xs text-slate-500 mt-1">Lengkapi data pesanan customer dan scan QRIS untuk penyelesaian transaksi.</p>
      </div>

      {/* Outlet Pickup Alert Banner */}
      <div className="bg-emerald-900 text-white rounded-2xl p-4 flex items-center space-x-3 shadow-md border border-emerald-700">
        <MapPin className="w-6 h-6 text-amber-400 shrink-0" />
        <div className="text-xs">
          <span className="font-extrabold text-amber-300 block">📍 LAYANAN PICKUP ONLY (AMBIL DI OUTLET)</span>
          <span>Pesanan diambil secara mandiri di Outlet <strong>SYAFA SALAD & JUICE</strong> (Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kel. Sukorejo, Kec. Gunung Pati, Semarang).</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Customer Data Form */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-brand-600" />
              <span>Data Pesanan Customer</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap Pemesan <span className="text-rose-600 font-extrabold">* (Wajib)</span>
                </label>
                <input
                  type="text"
                  name="recipient_name"
                  required
                  placeholder="Masukkan Nama Lengkap Anda"
                  value={formData.recipient_name}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor WhatsApp / HP <span className="text-rose-600 font-extrabold">* (Wajib)</span>
                </label>
                <input
                  type="text"
                  name="recipient_phone"
                  required
                  placeholder="Contoh: 087764928528"
                  value={formData.recipient_phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Alamat Jalan / Patokan <span className="text-slate-400 font-semibold">(Opsional)</span>
              </label>
              <textarea
                name="address"
                rows="2"
                placeholder="Alamat tempat tinggal / patokan rumah Anda (Opsional)..."
                value={formData.address}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catatan Pemesanan <span className="text-slate-400 font-semibold">(Opsional)</span>
              </label>
              <input
                type="text"
                name="notes"
                placeholder="Contoh: Minta es nya sedikit saja, bungkus rapat..."
                value={formData.notes}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Delivery & Payment Selection */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-6">
            
            {/* Delivery Choice (Pickup Only) */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-800 text-base flex items-center space-x-2">
                <Truck className="w-5 h-5 text-brand-600" />
                <span>Metode Pengiriman</span>
              </h3>

              <div className="p-4 rounded-2xl border-2 border-brand-600 bg-brand-50/50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold shadow">
                    📍
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-800 text-xs block">Pickup Only (Ambil Di Outlet)</span>
                    <span className="text-[11px] text-slate-500 font-medium">Ambil mandiri di outlet Sukorejo, Gunung Pati, Kota Semarang</span>
                  </div>
                </div>
                <span className="text-xs font-black text-brand-700 bg-brand-100 px-3 py-1 rounded-full border border-brand-200">
                  GRATIS
                </span>
              </div>
            </div>

            {/* Payment Choice (QRIS Only) */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-800 text-base flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <span>Metode Pembayaran</span>
              </h3>

              <div className="p-4 rounded-2xl border-2 border-emerald-600 bg-emerald-50/50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow">
                    📲
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-800 text-xs block">QRIS Only (All Payment E-Wallet & M-Banking)</span>
                    <span className="text-[11px] text-slate-500 font-medium">Scan QRIS dari GoPay, OVO, DANA, ShopeePay, atau Mobile Banking</span>
                  </div>
                </div>
                <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                  QRIS AKTIF
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4 sticky top-28">
            <h3 className="font-extrabold text-slate-800 text-base border-b border-slate-100 pb-3">
              Ringkasan Pesanan
            </h3>

            {/* Items List */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.cartId} className="flex justify-between items-center text-xs">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0" />
                    <div className="min-w-0">
                      <span className="font-extrabold text-slate-800 truncate block">{item.name}</span>
                      {item.variant && (
                        <span className="text-[10px] text-amber-700 bg-amber-50 font-bold px-1.5 py-0.5 rounded border border-amber-200 block truncate">
                          Varian: {item.variant}
                        </span>
                      )}
                      <span className="text-slate-400 font-medium text-[11px]">
                        {item.quantity} x {formatRupiah(item.price)}
                      </span>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-800 shrink-0">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Cost Breakdown */}
            <div className="border-t border-slate-100 pt-3 space-y-2 text-xs font-semibold text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal Produk</span>
                <span className="font-bold text-slate-800">{formatRupiah(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Biaya Pengiriman (Pickup Only)</span>
                <span className="font-extrabold text-brand-600">GRATIS</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Diskon Voucher ({appliedPromo?.code})</span>
                  <span className="font-extrabold">-{formatRupiah(discountAmount)}</span>
                </div>
              )}

              <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-slate-900">
                <span className="font-extrabold text-sm">Total Pembayaran (QRIS)</span>
                <span className="font-black text-xl text-brand-600">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            {/* Action Submit */}
            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-emerald-600 to-amber-500 hover:from-emerald-700 hover:to-amber-600 text-white font-black text-sm rounded-2xl shadow-xl shadow-emerald-600/20 hover:shadow-2xl transition transform hover:scale-102 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Membuat Pesanan...</span>
              ) : (
                <>
                  <span>Buat Pesanan & Bayar QRIS</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center space-x-2 text-[11px] text-slate-500 pt-1 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Transaksi Aman dengan QRIS Syafa Salad</span>
            </div>
          </div>
        </div>

      </div>

      {/* Payment QRIS Modal */}
      {showPaymentModal && createdOrder && (
        <PaymentUploadModal
          order={createdOrder}
          onClose={() => {
            setShowPaymentModal(false);
            onOrderSuccess(createdOrder.id);
          }}
          onSuccess={() => {
            onOrderSuccess(createdOrder.id);
          }}
        />
      )}

    </div>
  );
}
