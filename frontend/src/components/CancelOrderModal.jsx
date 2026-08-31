import React, { useState } from 'react';
import { X, AlertTriangle, XCircle } from 'lucide-react';

const REASON_OPTIONS = [
  'Salah memilih varian / menu produk',
  'Ingin mengubah alamat pengiriman',
  'Salah memilih metode pembayaran',
  'Bukti transfer bermasalah / ditolak',
  'Berubah pikiran / Alasan lainnya',
];

export default function CancelOrderModal({ order, onClose, onConfirm }) {
  const [selectedReason, setSelectedReason] = useState(REASON_OPTIONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!order) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalReason = selectedReason === 'Berubah pikiran / Alasan lainnya'
      ? (customReason.trim() || 'Berubah pikiran')
      : selectedReason;

    setSubmitting(true);
    try {
      await onConfirm(order.id, finalReason);
      onClose();
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4 border border-slate-100 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 text-rose-600">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-base">Alasan Pembatalan Pesanan</h3>
            <p className="text-xs text-slate-500">Order #{order.order_number}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-2">
            <label className="block font-bold text-slate-700">Pilih Alasan Pembatalan (Wajib)</label>
            {REASON_OPTIONS.map((reason) => (
              <div
                key={reason}
                onClick={() => setSelectedReason(reason)}
                className={`p-3 rounded-xl border cursor-pointer transition flex items-center space-x-3 ${
                  selectedReason === reason
                    ? 'border-rose-500 bg-rose-50/50 text-rose-900 ring-2 ring-rose-500/20 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  selectedReason === reason ? 'border-rose-600 bg-rose-600' : 'border-slate-300'
                }`}>
                  {selectedReason === reason && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span>{reason}</span>
              </div>
            ))}
          </div>

          {selectedReason === 'Berubah pikiran / Alasan lainnya' && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Jelaskan Alasan Anda</label>
              <textarea
                rows="2"
                required
                placeholder="Tuliskan alasan pembatalan..."
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>
          )}

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 font-bold text-slate-700 rounded-2xl"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-2xl shadow-md flex items-center justify-center space-x-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>{submitting ? 'Membatalkan...' : 'Batalkan Pesanan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
