import React, { useState } from 'react';
import { X, Upload, CreditCard, CheckCircle, Copy, AlertCircle } from 'lucide-react';
import { formatRupiah } from '../utils/formatter';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function PaymentUploadModal({ order, onClose, onSuccess }) {
  const [proofUrl, setProofUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofUrl) {
      addToast('Unggah foto atau file bukti pembayaran terlebih dahulu.', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.uploadPaymentProof(order.id, proofUrl);
      addToast('Bukti pembayaran berhasil diunggah! Menunggu verifikasi admin.', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-base">Pembayaran & Bukti Transfer</h3>
              <p className="text-xs text-slate-500">Order #{order.order_number}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 text-slate-600 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Total Payment Highlight */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-amber-500 text-white text-center shadow-lg shadow-emerald-600/20">
            <span className="text-xs uppercase tracking-wider text-emerald-100 font-bold">Total Yang Harus Dibayar</span>
            <p className="text-3xl font-extrabold mt-0.5">{formatRupiah(order.total)}</p>
          </div>

          {/* QRIS Image Display */}
          <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              Scan Kode QRIS Resmi Syafa Salad & Juice
            </h4>
            <p className="text-[11px] text-slate-500 font-medium">
              Dapat di-scan melalui GoPay, OVO, DANA, ShopeePay, LinkAja, atau Mobile Banking pilihan Anda.
            </p>

            <div className="pt-2">
              <img
                src="/qris_syafa.jpg"
                alt="Kode QRIS Resmi Syafa Salad"
                className="w-60 h-60 mx-auto rounded-2xl border-2 border-emerald-300 shadow-md object-contain bg-white p-2"
              />
            </div>
          </div>

          {/* File Upload Section */}
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-slate-700">
              Unggah Bukti Pembayaran (Struk / Tangkapan Layar QRIS) *
            </label>

            <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-emerald-300 rounded-2xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/50 transition text-center bg-slate-50">
              <Upload className="w-6 h-6 text-emerald-600 mb-1" />
              <span className="text-xs font-bold text-slate-800">Klik untuk Pilih Foto / Drag File dari Perangkat</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Format pendukung: JPG, PNG, WEBP</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          {/* Preview Selection */}
          {proofUrl && (
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center space-x-3">
              <img src={proofUrl} alt="Preview Bukti" className="w-14 h-14 rounded-xl object-cover border border-emerald-300 shadow-xs" />
              <div className="flex-1">
                <span className="text-xs font-extrabold text-slate-800 block">Bukti Pembayaran Terpilih</span>
                <span className="text-[11px] text-emerald-700 font-bold flex items-center">
                  <CheckCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  Foto siap dikirim untuk verifikasi
                </span>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading || !proofUrl}
              className="w-1/2 py-3 bg-gradient-to-r from-emerald-600 to-amber-500 hover:from-emerald-700 hover:to-amber-600 text-white font-extrabold rounded-2xl text-xs shadow-lg shadow-emerald-600/30 disabled:opacity-50 transition"
            >
              {loading ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
