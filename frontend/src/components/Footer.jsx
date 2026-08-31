import React from 'react';
import { MapPin, Phone, Clock, Mail, Heart } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <img src="/logo_syafa.jpg" alt="Syafa Salad Logo" className="w-10 h-10 rounded-2xl object-cover border border-emerald-500/50 shadow-md" />
              <span className="text-xl font-extrabold text-white tracking-tight">
                SYAFA SALAD & JUS
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              "Segarnya Alami, Sehatnya Setiap Hari!"<br />
              Pilihan terpercaya salad buah segar & jus murni 100% tanpa pengawet buatan. Khusus Wilayah Kota Semarang.
            </p>
            <div className="pt-2 flex items-center space-x-3">
              <a
                href="https://wa.me/6287764928528"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center space-x-2 transition shadow-md"
                title="WhatsApp Hotline Semarang"
              >
                <Phone className="w-4 h-4" />
                <span>WhatsApp: 0877-6492-8528</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Navigasi Utama</h4>
            <ul className="space-y-2 text-xs">
              {[
                { id: 'home', label: 'Halaman Utama (Home)' },
                { id: 'menu', label: 'Katalog Menu & Produk' },
                { id: 'promo', label: 'Promo Spesial Hari Ini' },
                { id: 'about', label: 'Tentang Syafa Salad' },
                { id: 'contact', label: 'Hubungi Kami' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onNavigate(item.id)}
                    className="hover:text-brand-400 transition"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Operating Hours */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Jam Operasional Toko</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start space-x-2">
                <Clock className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">Senin - Sabtu:</span>
                  <span>08.00 - 20.00 WIB</span>
                </div>
              </li>
              <li className="flex items-start space-x-2">
                <Clock className="w-4 h-4 text-accent-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">Minggu & Hari Libur:</span>
                  <span>09.00 - 18.00 WIB</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Store Location */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Lokasi Outlet Semarang</h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <span>Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kelurahan Sukorejo, Kecamatan Gunung Pati, Kota Semarang, Jawa Tengah</span>
              </p>
              <p className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-brand-500 shrink-0" />
                <span>info@syafasalad.com</span>
              </p>
              <span className="inline-block mt-1 px-2.5 py-1 bg-brand-900 text-brand-300 font-bold rounded-lg text-[10px]">
                📍 Layanan Khusus Kota Semarang
              </span>
            </div>
          </div>

        </div>

        {/* Footer Bottom / Copyright */}
        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Syafa Salad dan Jus. All Rights Reserved. (Gunung Pati, Kota Semarang)</p>
          <p className="flex items-center space-x-1 text-[11px]">
            <span>Dibuat dengan</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
            <span>untuk Uji Kompetensi Keahlian (UKK)</span>
          </p>
        </div>

      </div>
    </footer>
  );
}
