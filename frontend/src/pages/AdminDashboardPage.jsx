import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, ShoppingBag, FolderKanban, Users, Tag, Star, FileText,
  Plus, Edit, Trash2, CheckCircle2, XCircle, Search, Download, Printer, Eye, Filter, RefreshCw, ArrowRight, Check, TrendingUp
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatRupiah, formatDate, getOrderStatusBadge, getPaymentStatusBadge } from '../utils/formatter';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const { addToast } = useToast();

  // Overview Stats
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  // Products state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Orders state
  const [adminOrders, setAdminOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [inspectingOrder, setInspectingOrder] = useState(null);

  // Promotions state
  const [promotions, setPromotions] = useState([]);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);

  // Users state
  const [usersList, setUsersList] = useState([]);

  // Reviews state
  const [reviewsList, setReviewsList] = useState([]);

  // Report state
  const [reportPeriod, setReportPeriod] = useState('month');
  const [reportData, setReportData] = useState(null);

  // Confirmation Modal
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: '', id: null, title: '' });

  // 1. Fetch Dashboard Stats
  const fetchDashboard = () => {
    setLoadingDashboard(true);
    api.getDashboardStats()
      .then((res) => setDashboardData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoadingDashboard(false));
  };

  // 2. Fetch Products
  const fetchProducts = () => {
    api.getProducts()
      .then((res) => setProducts(res.products || []))
      .catch((err) => console.error(err));
  };

  // 3. Fetch Categories
  const fetchCategories = () => {
    api.getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch((err) => console.error(err));
  };

  // 4. Fetch Admin Orders
  const fetchAdminOrders = () => {
    api.getAdminOrders({ status: orderStatusFilter })
      .then((res) => setAdminOrders(res.orders || []))
      .catch((err) => console.error(err));
  };

  // 5. Fetch Promotions
  const fetchPromotions = () => {
    api.getPromotions()
      .then((res) => setPromotions(res.promotions || []))
      .catch((err) => console.error(err));
  };

  // 6. Fetch Users
  const fetchUsers = () => {
    api.getUsers()
      .then((res) => setUsersList(res.users || []))
      .catch((err) => console.error(err));
  };

  // 7. Fetch Reviews
  const fetchReviews = () => {
    api.getAllReviews()
      .then((res) => setReviewsList(res.reviews || []))
      .catch((err) => console.error(err));
  };

  // 8. Fetch Sales Report
  const fetchReport = () => {
    api.getSalesReport({ period: reportPeriod })
      .then((res) => setReportData(res.report))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchDashboard();
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (activeTab === 'products' || activeTab === 'overview') fetchProducts();
    if (activeTab === 'orders') fetchAdminOrders();
    if (activeTab === 'promos') fetchPromotions();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'reviews') fetchReviews();
    if (activeTab === 'reports') fetchReport();
  }, [activeTab, orderStatusFilter, reportPeriod]);

  // Product Form Handler
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const form = e.target;
    const payload = {
      name: form.name.value,
      category_id: form.category_id.value,
      price: form.price.value,
      discount_price: form.discount_price.value || 0,
      stock: form.stock.value || 0,
      size_info: form.size_info.value,
      description: form.description.value,
      composition: form.composition.value,
      image: form.image.value,
      status: form.status.value,
      promo_ends_at: form.promo_ends_at?.value ? new Date(form.promo_ends_at.value).toISOString() : null,
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        addToast('Produk berhasil diperbarui!', 'success');
      } else {
        await api.createProduct(payload);
        addToast('Produk baru berhasil ditambahkan!', 'success');
      }
      setShowProductModal(false);
      setEditingProduct(null);
      fetchProducts();
      fetchDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Promo Voucher Form Handler
  const handleSavePromo = async (e) => {
    e.preventDefault();
    const form = e.target;
    const payload = {
      code: form.code.value.toUpperCase(),
      name: form.name.value,
      discount_type: form.discount_type.value,
      discount_value: parseFloat(form.discount_value.value || 0),
      minimum_purchase: parseFloat(form.minimum_purchase.value || 0),
      maximum_discount: parseFloat(form.maximum_discount.value || 0),
      status: form.status.value,
    };

    try {
      if (editingPromo) {
        await api.updatePromotion(editingPromo.id, payload);
        addToast('Voucher promo berhasil diperbarui!', 'success');
      } else {
        await api.createPromotion(payload);
        addToast('Voucher promo baru berhasil ditambahkan!', 'success');
      }
      setShowPromoModal(false);
      setEditingPromo(null);
      fetchPromotions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Order Status Change Handler
  const handleUpdateOrderStatus = async (orderId, newStatus, payStatus) => {
    try {
      await api.updateOrderStatus(orderId, { order_status: newStatus, payment_status: payStatus });
      addToast('Status pesanan berhasil diperbarui!', 'success');
      fetchAdminOrders();
      fetchDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Verify Payment Handler
  const handleVerifyPayment = async (orderId, action, nextStatus = 'processing') => {
    try {
      const res = await api.verifyPayment(orderId, action, nextStatus);
      addToast(res.message, 'success');
      setInspectingOrder(null);
      fetchAdminOrders();
      fetchDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Delete Action Confirm
  const handleDeleteConfirm = async () => {
    try {
      if (deleteConfirm.type === 'product') {
        await api.deleteProduct(deleteConfirm.id);
        addToast('Produk berhasil dihapus', 'info');
        fetchProducts();
      } else if (deleteConfirm.type === 'promo') {
        await api.deletePromotion(deleteConfirm.id);
        addToast('Promo berhasil dihapus', 'info');
        fetchPromotions();
      } else if (deleteConfirm.type === 'review') {
        await api.deleteReview(deleteConfirm.id);
        addToast('Ulasan berhasil dihapus', 'info');
        fetchReviews();
      } else if (deleteConfirm.type === 'user') {
        await api.deleteUser(deleteConfirm.id);
        addToast('Pengguna berhasil dihapus', 'info');
        fetchUsers();
      }
      setDeleteConfirm({ isOpen: false, type: '', id: null, title: '' });
      fetchDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Toggle User Status Handler
  const handleToggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      const res = await api.updateUserStatus(userId, newStatus);
      addToast(res.message, 'success');
      fetchUsers();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Export CSV Report Function
  const exportCSVReport = () => {
    if (!reportData || !reportData.orders) return;
    const headers = ['ID Pesanan', 'Nomor Pesanan', 'Tanggal', 'Pelanggan', 'Email', 'Metode Bayar', 'Status', 'Total (Rp)'];
    const rows = reportData.orders.map((o) => [
      o.id,
      o.order_number,
      o.created_at,
      `"${o.customer_name}"`,
      o.customer_email,
      `"${o.payment_method}"`,
      o.order_status,
      o.total,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Penjualan_SyafaSalad_${reportPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartData = dashboardData?.salesChart || dashboardData?.dailySales || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
        <div className="flex items-center space-x-4">
          <img
            src="/admin_avatar.jpg"
            alt="Foto Profil Admin Syafa"
            className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400 shadow-lg"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">ADMIN DASHBOARD</h1>
            <p className="text-xs text-slate-300">Sistem Informasi E-Commerce "SYAFA SALAD & JUS"</p>
          </div>
        </div>

        <button
          onClick={() => {
            fetchDashboard();
            fetchAdminOrders();
            addToast('Data dashboard berhasil diperbarui', 'info');
          }}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center space-x-2 transition border border-white/20"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar Tabs */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-4 border border-slate-100 shadow-card space-y-1 no-print">
          {[
            { id: 'overview', label: 'Ringkasan & Stats', icon: LayoutDashboard },
            { id: 'products', label: 'Kelola Produk', icon: ShoppingBag },
            { id: 'orders', label: 'Kelola Pesanan', icon: FolderKanban },
            { id: 'users', label: 'Kelola User', icon: Users },
            { id: 'promos', label: 'Kelola Promo', icon: Tag },
            { id: 'reviews', label: 'Kelola Review', icon: Star },
            { id: 'reports', label: 'Laporan Penjualan', icon: FileText },
          ].map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <IconComp className="w-4 h-4 text-amber-400" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Stat Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-card space-y-1">
                  <span className="text-slate-400 text-xs font-bold block">Total Pendapatan</span>
                  <span className="text-xl font-extrabold text-emerald-600">
                    {formatRupiah(dashboardData?.stats?.totalRevenue || 0)}
                  </span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-card space-y-1">
                  <span className="text-slate-400 text-xs font-bold block">Total Transaksi</span>
                  <span className="text-2xl font-extrabold text-slate-800">
                    {dashboardData?.stats?.totalOrders || 0}
                  </span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-card space-y-1">
                  <span className="text-slate-400 text-xs font-bold block">Pesanan Diproses</span>
                  <span className="text-2xl font-extrabold text-amber-600">
                    {dashboardData?.stats?.pendingOrders || 0}
                  </span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-card space-y-1">
                  <span className="text-slate-400 text-xs font-bold block">Total Pelanggan</span>
                  <span className="text-2xl font-extrabold text-brand-700">
                    {dashboardData?.stats?.totalUsers || 0}
                  </span>
                </div>
              </div>

              {/* Bar Chart Section */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-brand-600" />
                    <h3 className="font-extrabold text-slate-800 text-base">Grafik Penjualan Harian (7 Hari Terakhir)</h3>
                  </div>
                  <span className="text-xs font-bold text-slate-400">Pemberitahuan Real-Time</span>
                </div>

                {loadingDashboard ? (
                  <div className="h-64 bg-slate-100 rounded-2xl animate-pulse flex items-center justify-center">
                    <span className="text-xs text-slate-400 font-bold">Memuat Grafik Penjualan...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="h-64 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                          <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(v) => `Rp${v / 1000}k`} />
                          <Tooltip
                            formatter={(value) => [formatRupiah(value), 'Omset Penjualan']}
                            labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                          />
                          <Bar dataKey="total" fill="#16a34a" radius={[8, 8, 0, 0]} barSize={36} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Breakdown Badges */}
                    <div className="grid grid-cols-7 gap-1 pt-2 border-t border-slate-100">
                      {chartData.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 p-2 rounded-xl text-center border border-slate-100">
                          <span className="text-[10px] text-slate-500 font-bold block truncate">{item.date}</span>
                          <span className="text-xs font-black text-brand-700 block">
                            {item.total > 0 ? formatRupiah(item.total) : 'Rp 0'}
                          </span>
                          <span className="text-[9px] text-slate-400 font-medium block">
                            {item.order_count || 0} order
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Top Selling Products */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
                <h3 className="font-extrabold text-slate-800 text-base">Produk Terlaris (Leaderboard)</h3>
                <div className="space-y-3">
                  {(dashboardData?.topProducts || []).map((tp, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-black text-xs flex items-center justify-center">
                          #{i + 1}
                        </span>
                        <img src={tp.image} alt={tp.name} className="w-10 h-10 rounded-xl object-cover border" />
                        <div>
                          <span className="font-bold text-slate-800 block">{tp.name}</span>
                          <span className="text-slate-400">{tp.total_sold} porsi terjual</span>
                        </div>
                      </div>
                      <span className="font-extrabold text-brand-700">{formatRupiah(tp.total_revenue)}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">Katalog Produk Menu</h3>
                  <p className="text-xs text-slate-500">Kelola stok, harga promo, dan varian menu.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Menu Baru</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-extrabold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Produk</th>
                      <th className="p-3">Kategori</th>
                      <th className="p-3">Harga & Promo</th>
                      <th className="p-3">Stok</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="p-3 flex items-center space-x-3">
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover border" />
                          <div>
                            <span className="font-bold text-slate-800 block">{p.name}</span>
                            <span className="text-[10px] text-slate-400">{p.size_info}</span>
                          </div>
                        </td>
                        <td className="p-3 text-slate-600">{p.category_name}</td>
                        <td className="p-3">
                          <span className="font-bold text-slate-800 block">{formatRupiah(p.price)}</span>
                          {p.discount_price > 0 && (
                            <span className="text-[10px] text-emerald-600 font-bold">Promo: {formatRupiah(p.discount_price)}</span>
                          )}
                        </td>
                        <td className="p-3 font-bold text-slate-700">{p.stock} porsi</td>
                        <td className="p-3 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingProduct(p);
                              setShowProductModal(true);
                            }}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm({ isOpen: true, type: 'product', id: p.id, title: `Hapus menu "${p.name}"?` })}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 rounded-lg text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT & PAYMENT VERIFICATION */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">Manajemen Pesanan Pelanggan</h3>
                  <p className="text-xs text-slate-500">Verifikasi bukti transfer bank/QRIS & ubah status pengiriman.</p>
                </div>

                {/* Filter Status Pills */}
                <div className="flex items-center space-x-1 overflow-x-auto text-[11px] font-bold">
                  {['all', 'waiting_payment', 'verifying', 'processing', 'completed', 'cancelled'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl capitalize transition ${
                        orderStatusFilter === st
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Admin Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-extrabold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Order ID & Tanggal</th>
                      <th className="p-3">Pelanggan</th>
                      <th className="p-3">Total & Metode</th>
                      <th className="p-3">Status Pesanan & Lanjut Status</th>
                      <th className="p-3">Status Bayar</th>
                      <th className="p-3 text-right">Aksi & Verifikasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold">
                    {adminOrders.map((ord) => {
                      const orderBadge = getOrderStatusBadge(ord.order_status);
                      const payBadge = getPaymentStatusBadge(ord.payment_status);

                      return (
                        <tr key={ord.id} className="hover:bg-slate-50/80">
                          <td className="p-3">
                            <span className="font-extrabold text-slate-800 block">#{ord.order_number}</span>
                            <span className="text-[10px] text-slate-400">{formatDate(ord.created_at)}</span>
                          </td>
                          <td className="p-3">
                            <span className="font-bold text-slate-800 block">{ord.customer_name}</span>
                            <span className="text-[10px] text-slate-400">{ord.recipient_phone}</span>
                            {ord.notes && <span className="text-[10px] text-brand-700 font-bold block">{ord.notes}</span>}
                          </td>
                          <td className="p-3">
                            <span className="font-extrabold text-brand-700 block">{formatRupiah(ord.total)}</span>
                            <span className="text-[10px] text-slate-500">{ord.payment_method}</span>
                          </td>
                          <td className="p-3 space-y-1">
                            <select
                              value={ord.order_status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value, ord.payment_status)}
                              className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-[11px] font-bold w-full"
                            >
                              <option value="waiting_payment">Menunggu Pembayaran</option>
                              <option value="verifying">Menunggu Verifikasi</option>
                              <option value="processing">Sedang Diproses Dapur</option>
                              <option value="ready_for_shipment">Siap Diambil/Dikirim</option>
                              <option value="shipped">Dalam Pengiriman</option>
                              <option value="completed">Selesai</option>
                              <option value="cancelled">Dibatalkan</option>
                            </select>

                            {/* Quick Next Status Button */}
                            {ord.order_status === 'processing' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'shipped', 'verified')}
                                className="w-full py-1 bg-emerald-600 text-white font-extrabold text-[10px] rounded-md shadow-xs hover:bg-emerald-700 transition flex items-center justify-center space-x-1"
                              >
                                <span>➔ Lanjut: Dalam Pengiriman</span>
                              </button>
                            )}
                            {(ord.order_status === 'shipped' || ord.order_status === 'ready_for_shipment') && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'completed', 'verified')}
                                className="w-full py-1 bg-brand-700 text-white font-extrabold text-[10px] rounded-md shadow-xs hover:bg-brand-800 transition flex items-center justify-center space-x-1"
                              >
                                <span>➔ Lanjut: Tandai Selesai</span>
                              </button>
                            )}
                          </td>
                          <td className="p-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${payBadge.bg}`}>
                              {payBadge.label}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            {ord.proof_image ? (
                              <button
                                onClick={() => setInspectingOrder(ord)}
                                className="px-3 py-1.5 bg-blue-600 text-white text-[11px] font-extrabold rounded-lg hover:bg-blue-700 transition shadow"
                              >
                                Periksa Bukti
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400">Tanpa Bukti</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: USERS MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base flex items-center space-x-2">
                    <Users className="w-5 h-5 text-amber-500" />
                    <span>Kelola Pengguna / Pelanggan</span>
                  </h3>
                  <p className="text-xs text-slate-500">Kelola status aktif/nonaktif dan daftar seluruh akun pengguna terdaftar.</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200">
                    Total: {usersList.length} User
                  </span>
                  <button
                    onClick={fetchUsers}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                    title="Refresh Data User"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">
                      <th className="p-3">Pengguna</th>
                      <th className="p-3">Telepon / WhatsApp</th>
                      <th className="p-3">Alamat</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Pesanan</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersList.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="p-6 text-center text-slate-400 font-medium">
                          Belum ada data pengguna terdaftar.
                        </td>
                      </tr>
                    ) : (
                      usersList.map((usr) => (
                        <tr key={usr.id} className="hover:bg-slate-50/80 transition">
                          <td className="p-3">
                            <div className="font-extrabold text-slate-800">{usr.name}</div>
                            <div className="text-[11px] text-slate-400">{usr.email}</div>
                          </td>
                          <td className="p-3 font-semibold text-slate-700">
                            {usr.phone || '-'}
                          </td>
                          <td className="p-3 text-slate-600 max-w-xs truncate font-medium">
                            {usr.address || '-'}
                          </td>
                          <td className="p-3">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              usr.role === 'admin' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-100 text-blue-800 border border-blue-200'
                            }`}>
                              {usr.role}
                            </span>
                          </td>
                          <td className="p-3 font-extrabold text-slate-800">
                            {usr.order_count || 0} Pesanan
                          </td>
                          <td className="p-3">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              usr.status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                            }`}>
                              {usr.status === 'active' ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {usr.role !== 'admin' && (
                                <button
                                  onClick={() => handleToggleUserStatus(usr.id, usr.status)}
                                  className={`px-3 py-1.5 text-[11px] font-extrabold rounded-xl transition shadow-xs ${
                                    usr.status === 'active'
                                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                                  }`}
                                >
                                  {usr.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>
                              )}
                              {usr.role !== 'admin' && (
                                <button
                                  onClick={() => setDeleteConfirm({ isOpen: true, type: 'user', id: usr.id, title: `Hapus pengguna ${usr.name}?` })}
                                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                                  title="Hapus Pengguna"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: PROMOTIONS */}
          {activeTab === 'promos' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">Kelola Voucher Promo</h3>
                  <p className="text-xs text-slate-500">Buat dan kelola kode voucher promo potongan belanja pelanggan.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingPromo(null);
                    setShowPromoModal(true);
                  }}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow"
                >
                  + Tambah Voucher
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {promotions.map((pr) => (
                  <div key={pr.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-extrabold text-brand-700 text-base tracking-wider uppercase">{pr.code}</span>
                      <p className="font-bold text-slate-800">{pr.name}</p>
                      <p className="text-slate-500">Diskon: {pr.discount_type === 'percent' ? `${pr.discount_value}%` : formatRupiah(pr.discount_value)}</p>
                    </div>
                    <button
                      onClick={() => setDeleteConfirm({ isOpen: true, type: 'promo', id: pr.id, title: `Hapus voucher ${pr.code}?` })}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-4">
              <h3 className="font-extrabold text-slate-800 text-base border-b border-slate-100 pb-3">Review & Rating Pelanggan</h3>

              <div className="space-y-3">
                {reviewsList.map((rev) => (
                  <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start justify-between text-xs space-y-1">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800">{rev.user_name}</span>
                        <span className="text-[10px] text-slate-400">({rev.product_name})</span>
                      </div>
                      <div className="flex items-center space-x-1 text-amber-500 my-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        ))}
                      </div>
                      <p className="text-slate-600">{rev.comment}</p>
                    </div>
                    <button
                      onClick={() => setDeleteConfirm({ isOpen: true, type: 'review', id: rev.id, title: 'Hapus ulasan ini?' })}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: REPORTS */}
          {activeTab === 'reports' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-card space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 no-print">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">Laporan Rekap Penjualan</h3>
                  <p className="text-xs text-slate-500">Cetak laporan atau unduh format data CSV/PDF.</p>
                </div>

                <div className="flex items-center space-x-3">
                  <select
                    value={reportPeriod}
                    onChange={(e) => setReportPeriod(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
                  >
                    <option value="today">Hari Ini</option>
                    <option value="week">Minggu Ini</option>
                    <option value="month">Bulan Ini</option>
                    <option value="year">Tahun Ini</option>
                  </select>

                  <button
                    onClick={exportCSVReport}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow flex items-center space-x-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center space-x-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak PDF</span>
                  </button>
                </div>
              </div>

              {/* Printable Report View */}
              <div className="space-y-4 printable-area">
                <div className="border-b border-slate-900 pb-4 text-center sm:text-left flex justify-between items-end">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">LAPORAN PENJUALAN SYAFA SALAD & JUICE</h2>
                    <p className="text-xs text-slate-600">Alamat: Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kel. Sukorejo, Kec. Gunung Pati, Kota Semarang</p>
                    <p className="text-xs text-slate-500">Periode: <strong className="uppercase">{reportPeriod}</strong></p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-extrabold text-slate-900">Total Omset</p>
                    <p className="text-lg font-black text-brand-700">{formatRupiah(reportData?.summary?.revenue || 0)}</p>
                  </div>
                </div>

                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-100 text-slate-800 font-extrabold">
                    <tr>
                      <th className="p-2.5 border-b">ID Order</th>
                      <th className="p-2.5 border-b">Tanggal</th>
                      <th className="p-2.5 border-b">Pelanggan</th>
                      <th className="p-2.5 border-b">Metode Pembayaran</th>
                      <th className="p-2.5 border-b">Status</th>
                      <th className="p-2.5 border-b text-right">Total (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-semibold">
                    {(reportData?.orders || []).map((ord) => (
                      <tr key={ord.id}>
                        <td className="p-2.5 font-bold">#{ord.order_number}</td>
                        <td className="p-2.5">{formatDate(ord.created_at)}</td>
                        <td className="p-2.5">{ord.customer_name}</td>
                        <td className="p-2.5">{ord.payment_method}</td>
                        <td className="p-2.5 font-bold">{ord.order_status}</td>
                        <td className="p-2.5 text-right font-bold text-brand-700">{formatRupiah(ord.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* MODAL: Payment Proof Inspector */}
      {inspectingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4 border border-slate-100 shadow-2xl relative">
            <h3 className="font-extrabold text-slate-800 text-base">Verifikasi Bukti Pembayaran</h3>
            <p className="text-xs text-slate-500">Order #{inspectingOrder.order_number} • Total {formatRupiah(inspectingOrder.total)}</p>

            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-h-72 flex items-center justify-center">
              <img src={inspectingOrder.proof_image} alt="Bukti Transfer" className="max-h-70 object-contain" />
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-slate-600 block">Pilih Status Lanjutan Setelah ACC:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleVerifyPayment(inspectingOrder.id, 'approve', 'processing')}
                  className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] rounded-xl shadow"
                >
                  ✓ ACC & Diproses Dapur
                </button>
                <button
                  onClick={() => handleVerifyPayment(inspectingOrder.id, 'approve', 'shipped')}
                  className="py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-[11px] rounded-xl shadow"
                >
                  ✓ ACC & Siap Kirim
                </button>
              </div>

              <div className="flex space-x-2 pt-1">
                <button
                  onClick={() => handleVerifyPayment(inspectingOrder.id, 'reject')}
                  className="flex-1 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-xs rounded-xl"
                >
                  ✕ Tolak Bukti
                </button>
                <button
                  onClick={() => handleVerifyPayment(inspectingOrder.id, 'approve', 'completed')}
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl"
                >
                  ✓ ACC & Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Product Form */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 space-y-4 border border-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="font-extrabold text-slate-800 text-base">
              {editingProduct ? 'Edit Produk Menu' : 'Tambah Produk Menu Baru'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Produk</label>
                  <input type="text" name="name" required defaultValue={editingProduct?.name || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori</label>
                  <select name="category_id" required defaultValue={editingProduct?.category_id || categories[0]?.id} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga Normal (Rp)</label>
                  <input type="number" name="price" required defaultValue={editingProduct?.price || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga Promo (Rp)</label>
                  <input type="number" name="discount_price" defaultValue={editingProduct?.discount_price || 0} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stok</label>
                  <input type="number" name="stock" required defaultValue={editingProduct?.stock || 20} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
              </div>

              {/* Promo Timer Expiration Date-Time Picker */}
              <div className="bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-extrabold text-amber-900 text-xs flex items-center space-x-1">
                    <Tag className="w-3.5 h-3.5 text-amber-600" />
                    <span>Waktu Berakhir Promo (Timer Countdown Live)</span>
                  </label>
                  <span className="text-[10px] text-amber-700 font-bold">Opsional</span>
                </div>
                <input
                  type="datetime-local"
                  id="promo_ends_at"
                  name="promo_ends_at"
                  defaultValue={
                    editingProduct?.promo_ends_at
                      ? new Date(new Date(editingProduct.promo_ends_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                      : ''
                  }
                  className="w-full p-2.5 bg-white border border-amber-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center space-x-1.5 pt-1">
                  <span className="text-[10px] text-slate-500 font-bold">Preset Cepat:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 24 * 3600 * 1000 - new Date().getTimezoneOffset() * 60000);
                      document.getElementById('promo_ends_at').value = d.toISOString().slice(0, 16);
                    }}
                    className="px-2.5 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 font-black text-[10px] rounded-lg shadow-xs"
                  >
                    +24 Jam
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 48 * 3600 * 1000 - new Date().getTimezoneOffset() * 60000);
                      document.getElementById('promo_ends_at').value = d.toISOString().slice(0, 16);
                    }}
                    className="px-2.5 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 font-black text-[10px] rounded-lg shadow-xs"
                  >
                    +48 Jam
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 7 * 24 * 3600 * 1000 - new Date().getTimezoneOffset() * 60000);
                      document.getElementById('promo_ends_at').value = d.toISOString().slice(0, 16);
                    }}
                    className="px-2.5 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 font-black text-[10px] rounded-lg shadow-xs"
                  >
                    +7 Hari
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      document.getElementById('promo_ends_at').value = '';
                    }}
                    className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[10px] rounded-lg"
                  >
                    Hapus Timer
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Ukuran / Porsi</label>
                <input type="text" name="size_info" defaultValue={editingProduct?.size_info || 'Regular (350ml / 300g)'} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">URL Gambar Produk</label>
                <input type="text" name="image" defaultValue={editingProduct?.image || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi Produk</label>
                <textarea name="description" rows="2" defaultValue={editingProduct?.description || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Komposisi / Bahan</label>
                <input type="text" name="composition" defaultValue={editingProduct?.composition || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Status Produk</label>
                <select name="status" defaultValue={editingProduct?.status || 'active'} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setShowProductModal(false)} className="flex-1 py-3 bg-slate-100 font-bold rounded-2xl">Batal</button>
                <button type="submit" className="flex-1 py-3 bg-brand-600 text-white font-extrabold rounded-2xl shadow-md">Simpan Produk</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Promo Voucher Form */}
      {showPromoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4 border border-slate-100 shadow-2xl relative">
            <h3 className="font-extrabold text-slate-800 text-base">
              {editingPromo ? 'Edit Voucher Promo' : 'Tambah Voucher Promo Baru'}
            </h3>

            <form onSubmit={handleSavePromo} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kode Voucher (Kapital)</label>
                <input type="text" name="code" required defaultValue={editingPromo?.code || ''} placeholder="MISAL: SYAFA20" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase font-bold text-slate-800" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Voucher / Judul Promo</label>
                <input type="text" name="name" required defaultValue={editingPromo?.name || ''} placeholder="Voucher Diskon Pelanggan Baru" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tipe Diskon</label>
                  <select name="discount_type" defaultValue={editingPromo?.discount_type || 'percent'} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                    <option value="percent">Persentase (%)</option>
                    <option value="fixed">Nominal Tetap (Rp)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nilai Diskon</label>
                  <input type="number" name="discount_value" required defaultValue={editingPromo?.discount_value || ''} placeholder="10 atau 5000" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Minimal Pembelian (Rp)</label>
                  <input type="number" name="minimum_purchase" defaultValue={editingPromo?.minimum_purchase || 0} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Maksimal Diskon (Rp)</label>
                  <input type="number" name="maximum_discount" defaultValue={editingPromo?.maximum_discount || 0} placeholder="0 untuk tanpa batas" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Status Voucher</label>
                <select name="status" defaultValue={editingPromo?.status || 'active'} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setShowPromoModal(false)} className="flex-1 py-3 bg-slate-100 font-bold rounded-2xl">Batal</button>
                <button type="submit" className="flex-1 py-3 bg-brand-600 text-white font-extrabold rounded-2xl shadow-md">Simpan Voucher</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        title="Konfirmasi Hapus"
        message={deleteConfirm.title}
        confirmText="Ya, Hapus"
        isDanger={true}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteConfirm({ isOpen: false, type: '', id: null, title: '' })}
      />

    </div>
  );
}
