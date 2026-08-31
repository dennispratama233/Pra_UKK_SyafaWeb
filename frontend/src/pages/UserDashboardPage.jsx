import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { User, ShoppingBag, Lock, Star, Upload, CheckCircle2, Clock, MapPin, Phone, MessageSquare, ChevronRight, Check, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';
import { formatRupiah, formatDate, getOrderStatusBadge, getPaymentStatusBadge } from '../utils/formatter';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import OrderTracker from '../components/OrderTracker';
import PaymentUploadModal from '../components/PaymentUploadModal';
import CancelOrderModal from '../components/CancelOrderModal';

export default function UserDashboardPage({ activeTab = 'orders' }) {
  const { user, updateProfileState } = useAuth();
  const { addToast } = useToast();

  const [currentTab, setCurrentTab] = useState(activeTab);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  // Password Form
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
  });

  // Payment Upload Modal state
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState(null);

  // Cancel Modal state
  const [cancellingOrderTarget, setCancellingOrderTarget] = useState(null);

  // Review Modal state
  const [reviewModalOrder, setReviewModalOrder] = useState(null);
  const [reviewModalProduct, setReviewModalProduct] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const fetchOrders = () => {
    setLoadingOrders(true);
    api.getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch((err) => console.error(err))
      .finally(() => setLoadingOrders(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateProfile(profileForm);
      updateProfileState(res.user);
      addToast(res.message, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updatePassword(passForm);
      addToast(res.message, 'success');
      setPassForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCompleteOrder = async (orderId) => {
    try {
      const res = await api.completeOrder(orderId);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      addToast(res.message, 'success');
      fetchOrders();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleConfirmCancelOrder = async (orderId, reason) => {
    try {
      const res = await api.cancelOrder(orderId, reason);
      addToast(res.message, 'info');
      fetchOrders();
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModalProduct) return;

    try {
      await api.submitReview({
        product_id: reviewModalProduct.product_id,
        order_id: reviewModalOrder.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      addToast('Ulasan Anda berhasil terkirim! Terima kasih.', 'success');
      setReviewModalOrder(null);
      setReviewModalProduct(null);
      setReviewForm({ rating: 5, comment: '' });
      fetchOrders();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Stats calculation
  const totalOrdersCount = orders.length;
  const completedOrdersCount = orders.filter((o) => o.order_status === 'completed').length;
  const totalSpent = orders
    .filter((o) => o.order_status === 'completed' || o.payment_status === 'verified')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Profile Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-accent-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-white text-brand-700 text-2xl font-black flex items-center justify-center shadow-md">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{user?.name}</h1>
            <p className="text-xs text-brand-100">{user?.email} • {user?.phone || 'Belum isi nomor'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 bg-white/10 backdrop-blur px-4 py-2.5 rounded-2xl">
          <div className="text-center">
            <span className="text-xs text-brand-100 block">Total Pesanan</span>
            <span className="text-lg font-black">{totalOrdersCount}</span>
          </div>
          <div className="h-8 w-px bg-white/20" />
          <div className="text-center">
            <span className="text-xs text-brand-100 block">Total Pengeluaran</span>
            <span className="text-lg font-black">{formatRupiah(totalSpent)}</span>
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar */}
        <div className="lg:col-span-3 bg-white/90 backdrop-blur rounded-3xl p-4 border border-slate-100 shadow-card space-y-1">
          {[
            { id: 'orders', label: 'Pesanan Saya', icon: ShoppingBag },
            { id: 'profile', label: 'Profil Saya', icon: User },
            { id: 'password', label: 'Ubah Password', icon: Lock },
          ].map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition ${
                  currentTab === tab.id
                    ? 'bg-brand-50 text-brand-700 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <IconComp className="w-4 h-4 text-brand-600" />
                  <span>{tab.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            );
          })}
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Tab: Orders */}
          {currentTab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white/90 backdrop-blur rounded-3xl p-6 border border-slate-100 shadow-card">
                <h3 className="font-extrabold text-slate-800 text-base mb-4">Riwayat & Status Pesanan Saya</h3>

                {loadingOrders ? (
                  <p className="text-xs text-slate-400">Memuat data pesanan...</p>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" />
                    <p className="text-xs">Belum ada riwayat pesanan.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => {
                      const orderBadge = getOrderStatusBadge(order.order_status);
                      const payBadge = getPaymentStatusBadge(order.payment_status);

                      const isCancelled = order.order_status === 'cancelled';
                      const isPaymentRejected = order.payment_status === 'rejected' && !isCancelled;
                      const isPaymentVerified = order.payment_status === 'verified';
                      const isCOD = order.payment_method.includes('Cash');
                      
                      // Proof uploaded pending (ONLY if not cancelled, not verified, not rejected)
                      const hasUploadedProofPending = Boolean(order.proof_image && order.payment_status === 'pending' && !isCancelled && order.order_status !== 'completed');

                      // Upload proof is ONLY allowed if: no proof uploaded yet OR if proof was rejected
                      const canUploadProof = (!order.proof_image || isPaymentRejected) && order.payment_status !== 'verified' && order.order_status !== 'completed' && !isCancelled;

                      // Order completion is ONLY allowed if payment is verified OR COD
                      const canCompleteFinal = (isPaymentVerified || isCOD) && order.order_status !== 'completed' && !isCancelled;

                      // Order cancellation is ONLY allowed if NOT yet confirmed by admin and NOT cancelled
                      const canCancelOrder = !isPaymentVerified && order.order_status !== 'processing' && order.order_status !== 'shipped' && order.order_status !== 'ready_for_shipment' && order.order_status !== 'completed' && !isCancelled;

                      return (
                        <div
                          key={order.id}
                          className="bg-slate-50/80 border border-slate-200/80 rounded-3xl p-6 space-y-4 hover:border-brand-200 hover:bg-white transition duration-300 shadow-xs"
                        >
                          {/* Order Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200/70 gap-2">
                            <div>
                              <span className="font-extrabold text-slate-800 text-sm">
                                #{order.order_number}
                              </span>
                              <span className="text-xs text-slate-400 block sm:inline sm:ml-3">
                                {formatDate(order.created_at)}
                              </span>
                            </div>

                            <div className="flex items-center space-x-2">
                              <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${orderBadge.bg}`}>
                                {orderBadge.label}
                              </span>
                              <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${payBadge.bg}`}>
                                {payBadge.label}
                              </span>
                            </div>
                          </div>

                          {/* REJECTED PAYMENT ALERT BANNER */}
                          {isPaymentRejected && (
                            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 space-y-2">
                              <div className="flex items-center space-x-2 text-xs font-bold text-rose-700">
                                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                                <span>Bukti Pembayaran Ditolak Oleh Admin. Silakan unggah bukti transfer yang sah atau batalkan pesanan ini.</span>
                              </div>
                            </div>
                          )}

                          {/* PROOF UPLOADED & WAITING VERIFICATION BANNER (ONLY SHOW IF NOT CANCELLED) */}
                          {hasUploadedProofPending && (
                            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3.5 flex items-center space-x-2 text-xs font-bold">
                              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                              <span>Bukti pembayaran Anda telah dikirim dan sedang diverifikasi oleh Admin. Anda tidak dapat mengunggah bukti baru sebelum ada keputusan Admin.</span>
                            </div>
                          )}

                          {/* PAYMENT VERIFIED BANNER */}
                          {isPaymentVerified && order.order_status !== 'completed' && (
                            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3.5 flex items-center space-x-2 text-xs font-bold">
                              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>Pembayaran Anda telah dikonfirmasi oleh Admin! Pesanan lanjut ke proses dapur & pengiriman (tidak dapat dibatalkan).</span>
                            </div>
                          )}

                          {/* Visual Progress Step Tracker */}
                          <OrderTracker
                            orderStatus={order.order_status}
                            paymentStatus={order.payment_status}
                            cancelledBy={order.cancelled_by}
                            cancelReason={order.cancel_reason}
                          />

                          {/* Order Items */}
                          <div className="space-y-2 pt-2">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-100 text-xs">
                                <div className="flex items-center space-x-3">
                                  <img src={item.product_image} alt={item.product_name} className="w-12 h-12 rounded-xl object-cover border" />
                                  <div>
                                    <span className="font-bold text-slate-800 block">{item.product_name}</span>
                                    <span className="text-slate-400">{item.quantity}x @ {formatRupiah(item.price)}</span>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                  <span className="font-extrabold text-slate-800">{formatRupiah(item.subtotal)}</span>
                                  
                                  {/* Review button if completed */}
                                  {order.order_status === 'completed' && (
                                    <button
                                      onClick={() => {
                                        setReviewModalOrder(order);
                                        setReviewModalProduct(item);
                                      }}
                                      className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[11px] rounded-xl flex items-center space-x-1"
                                    >
                                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                      <span>Beri Rating</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Order Footer & Action Buttons */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 gap-3 text-xs">
                            <div>
                              <span className="text-slate-500 block">Metode Pembayaran: <strong className="text-slate-700">{order.payment_method}</strong></span>
                              <span className="text-slate-500 block">Alamat: <strong className="text-slate-700">{order.address}</strong></span>
                              {order.notes && <span className="text-brand-700 font-bold block mt-0.5">Catatan: {order.notes}</span>}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-black text-brand-700 mr-2">Total: {formatRupiah(order.total)}</span>

                              {/* Upload Proof Button (Only allowed if no proof yet OR if rejected) */}
                              {canUploadProof && (
                                <button
                                  onClick={() => setSelectedOrderForPayment(order)}
                                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>{isPaymentRejected ? 'Upload Bukti Ulang' : 'Unggah Bukti'}</span>
                                </button>
                              )}

                              {/* Complete Order Button (Only allowed if payment verified or COD) */}
                              {canCompleteFinal && (
                                <button
                                  onClick={() => handleCompleteOrder(order.id)}
                                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition"
                                >
                                  <Check className="w-4 h-4" />
                                  <span>Pesanan Diterima (Selesai)</span>
                                </button>
                              )}

                              {/* Cancel Order Button with Reason Modal */}
                              {canCancelOrder && (
                                <button
                                  onClick={() => setCancellingOrderTarget(order)}
                                  className="px-3.5 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-xs rounded-xl transition flex items-center space-x-1"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Batalkan Pesanan</span>
                                </button>
                              )}
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Profile */}
          {currentTab === 'profile' && (
            <div className="bg-white/90 backdrop-blur rounded-3xl p-6 border border-slate-100 shadow-card space-y-4 max-w-xl">
              <h3 className="font-extrabold text-slate-800 text-base border-b border-slate-100 pb-3">Edit Profil Saya</h3>
              
              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nomor WhatsApp / HP</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Alamat Utama Pengiriman</label>
                  <textarea
                    rows="3"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-md"
                >
                  Simpan Perubahan
                </button>
              </form>
            </div>
          )}

          {/* Tab: Password */}
          {currentTab === 'password' && (
            <div className="bg-white/90 backdrop-blur rounded-3xl p-6 border border-slate-100 shadow-card space-y-4 max-w-xl">
              <h3 className="font-extrabold text-slate-800 text-base border-b border-slate-100 pb-3">Ubah Password Akun</h3>

              <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Password Saat Ini</label>
                  <input
                    type="password"
                    required
                    value={passForm.currentPassword}
                    onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Password Baru</label>
                  <input
                    type="password"
                    required
                    value={passForm.newPassword}
                    onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-md"
                >
                  Perbarui Password
                </button>
              </form>
            </div>
          )}

        </div>

      </div>

      {/* Payment Upload Modal */}
      {selectedOrderForPayment && (
        <PaymentUploadModal
          order={selectedOrderForPayment}
          onClose={() => setSelectedOrderForPayment(null)}
          onSuccess={() => {
            setSelectedOrderForPayment(null);
            fetchOrders();
          }}
        />
      )}

      {/* Cancel Order Modal (Requires reason) */}
      {cancellingOrderTarget && (
        <CancelOrderModal
          order={cancellingOrderTarget}
          onClose={() => setCancellingOrderTarget(null)}
          onConfirm={handleConfirmCancelOrder}
        />
      )}

      {/* Product Review Modal */}
      {reviewModalOrder && reviewModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4 border border-slate-100 shadow-2xl relative">
            <h3 className="font-extrabold text-slate-800 text-base">Beri Rating & Ulasan Produk</h3>
            <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <img src={reviewModalProduct.product_image} alt={reviewModalProduct.product_name} className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <span className="font-bold text-slate-800 text-xs block">{reviewModalProduct.product_name}</span>
                <span className="text-[11px] text-slate-400">Order #{reviewModalOrder.order_number}</span>
              </div>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Rating Bintang (1 - 5)</label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className="p-1"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Komentar / Ulasan Anda</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Ceritakan pengalaman Anda menyantap Syafa Salad & Juice..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setReviewModalOrder(null);
                    setReviewModalProduct(null);
                  }}
                  className="flex-1 py-3 bg-slate-100 font-bold rounded-2xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-brand-600 text-white font-extrabold rounded-2xl shadow-md"
                >
                  Kirim Ulasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
