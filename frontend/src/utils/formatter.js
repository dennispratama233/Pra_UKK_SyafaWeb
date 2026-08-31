// Currency Formatter
export const formatRupiah = (number) => {
  if (number === undefined || number === null || isNaN(number)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(number);
};

// Date Formatter
export const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Single Juice Price Helper (Melon, Jambu, Jeruk: 8.000 | Mangga, Naga, Alpukat: 9.000)
export const getSingleJuicePrice = (juiceName) => {
  if (!juiceName) return 9000;
  const name = juiceName.toLowerCase();
  if (name.includes('melon') || name.includes('jambu') || name.includes('jeruk')) return 8000;
  return 9000; // Mangga, Naga, Alpukat
};

// Combo Pricing Helper for 1-Juice Combo (Paket Hemat Sehat: 1 Salad 18k + 1 Juice - 3k Discount)
export const getComboPrice = (juiceName) => {
  if (!juiceName) return 24000;
  const name = juiceName.toLowerCase();
  if (name.includes('melon') || name.includes('jambu') || name.includes('jeruk')) return 23000;
  return 24000; // Mangga, Naga, Alpukat (18k + 9k - 3k = 24.000)
};

// Dynamic Pricing Helper for 3 Paket Jus (Sum of 3 Juices - Rp 3.000 Discount)
export const getThreeJuiceComboPrice = (j1, j2, j3) => {
  const sum = getSingleJuicePrice(j1) + getSingleJuicePrice(j2) + getSingleJuicePrice(j3);
  return Math.max(0, sum - 3000);
};

// Dynamic Pricing Helper for Paket Hemat Sehat 2 (1 Salad 18k + 2 Juices - Rp 4.000 Discount)
export const getTwoJuiceSaladComboPrice = (j1, j2) => {
  const sum = 18000 + getSingleJuicePrice(j1) + getSingleJuicePrice(j2);
  return Math.max(0, sum - 4000);
};

// Order Status Badge Helpers
export const getOrderStatusBadge = (status) => {
  switch (status) {
    case 'pending':
    case 'waiting_payment':
      return { label: 'Menunggu Pembayaran', bg: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'verifying':
      return { label: 'Menunggu Verifikasi', bg: 'bg-blue-100 text-blue-800 border-blue-200' };
    case 'processing':
      return { label: 'Sedang Diproses', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    case 'ready_for_shipment':
      return { label: 'Siap Diambil/Dikirim', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'shipped':
      return { label: 'Dalam Pengiriman', bg: 'bg-sky-100 text-sky-800 border-sky-200' };
    case 'completed':
      return { label: 'Pesanan Selesai', bg: 'bg-green-100 text-green-800 border-green-300' };
    case 'cancelled':
      return { label: 'Pesanan Dibatalkan', bg: 'bg-rose-100 text-rose-800 border-rose-200' };
    default:
      return { label: status, bg: 'bg-gray-100 text-gray-800 border-gray-200' };
  }
};

export const getPaymentStatusBadge = (status) => {
  switch (status) {
    case 'verified':
      return { label: 'Lunas / Diverifikasi', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'rejected':
      return { label: 'Ditolak', bg: 'bg-rose-100 text-rose-800 border-rose-200' };
    default:
      return { label: 'Belum Dibayar', bg: 'bg-amber-100 text-amber-800 border-amber-200' };
  }
};
