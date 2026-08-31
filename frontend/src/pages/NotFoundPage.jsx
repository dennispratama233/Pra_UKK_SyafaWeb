import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage({ onGoHome }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="text-6xl font-black text-brand-600">404</div>
      <h2 className="text-2xl font-extrabold text-slate-800">Halaman Tidak Ditemukan</h2>
      <p className="text-xs text-slate-500 max-w-sm">
        Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan.
      </p>
      <button
        onClick={onGoHome}
        className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-2xl shadow-md flex items-center space-x-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Halaman Utama</span>
      </button>
    </div>
  );
}

export function ForbiddenPage({ onGoHome }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="text-6xl font-black text-rose-600">403</div>
      <h2 className="text-2xl font-extrabold text-slate-800">Akses Ditolak (Forbidden)</h2>
      <p className="text-xs text-slate-500 max-w-sm">
        Anda tidak memiliki izin untuk mengakses halaman khusus Admin ini.
      </p>
      <button
        onClick={onGoHome}
        className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-2xl shadow-md flex items-center space-x-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Halaman Utama</span>
      </button>
    </div>
  );
}
