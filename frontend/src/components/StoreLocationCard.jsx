import React from 'react';
import { MapPin, Phone, Clock, Navigation, CheckCircle } from 'lucide-react';

export default function StoreLocationCard() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      <div className="bg-gradient-to-r from-emerald-600 via-brand-600 to-amber-500 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
        
        <div className="space-y-4 max-w-xl text-center md:text-left relative z-10">
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs font-black text-white">
            <MapPin className="w-4 h-4 text-amber-300" />
            <span>OUTLET RESMI KOTA SEMARANG</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Kunjungi Outlet Syafa Salad & Juice
          </h2>

          <div className="space-y-2 text-xs sm:text-sm text-emerald-50 font-medium">
            <p className="flex items-start justify-center md:justify-start space-x-2">
              <MapPin className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              <span>Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kelurahan Sukorejo, Kecamatan Gunung Pati, Kota Semarang, Jawa Tengah</span>
            </p>
            <p className="flex items-center justify-center md:justify-start space-x-2">
              <Phone className="w-4 h-4 text-amber-300 shrink-0" />
              <span>WhatsApp Hotline: <strong>0877-6492-8528</strong></span>
            </p>
            <p className="flex items-center justify-center md:justify-start space-x-2">
              <Clock className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Buka Setiap Hari: <strong>08.00 - 21.00 WIB</strong></span>
            </p>
          </div>

          <div className="pt-2">
            <a
              href="https://wa.me/6287764928528"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-brand-800 font-extrabold text-xs rounded-2xl shadow-lg hover:bg-amber-100 transition transform hover:scale-105"
            >
              <Navigation className="w-4 h-4 text-emerald-600" />
              <span>Hubungi via WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur border border-white/20 p-6 rounded-3xl text-center space-y-3 max-w-xs w-full">
          <div className="w-16 h-16 rounded-full bg-white text-emerald-700 text-3xl font-black mx-auto flex items-center justify-center shadow-lg">
            S
          </div>
          <h3 className="font-black text-white text-base">SYAFA SALAD & JUICE</h3>
          <p className="text-[11px] text-emerald-100 font-semibold">
            Segar, Alami, & Kaya Vitamin Untuk Semarang & Sekitarnya
          </p>
        </div>

      </div>
    </section>
  );
}
