import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Heart, Star, ShoppingCart } from 'lucide-react';

export default function Hero({ onExploreMenu }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-emerald-100/80 via-white via-amber-50/70 to-emerald-50 pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-emerald-100/50">
      
      {/* Dynamic Animated Colorful Glowing Orbs */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-emerald-400/30 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute top-1/3 right-0 w-[30rem] h-[30rem] bg-amber-400/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 left-1/3 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute top-10 left-1/2 w-72 h-72 bg-lime-300/25 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-amber-500 text-white px-4 py-1.5 rounded-full text-xs font-black shadow-lg shadow-emerald-600/20 transform hover:scale-105 transition">
              <Sparkles className="w-4 h-4 text-amber-200 animate-spin" />
              <span>#1 KULINER SEHAT & SEGAR KOTA SEMARANG</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Segarkan Hari-mu Dengan <span className="bg-gradient-to-r from-emerald-600 via-brand-500 via-amber-500 to-rose-500 bg-clip-text text-transparent">Salad Buah Segar</span> & Jus Murni!
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg text-slate-700 max-w-2xl font-medium leading-relaxed">
              Nikmati sajian salad buah potong segar dalam kemasan higienis dan jus buah murni berkualitas 100% tanpa pengawet.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onExploreMenu}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-600 via-brand-500 to-amber-500 hover:from-brand-700 hover:to-amber-600 text-white font-black text-base shadow-xl shadow-brand-600/30 hover:shadow-2xl transition transform hover:-translate-y-1 flex items-center justify-center space-x-3 group"
              >
                <span>Pesan Sekarang</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
              </button>

              <button
                onClick={onExploreMenu}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/90 hover:bg-white text-slate-800 border-2 border-emerald-200 font-extrabold text-base shadow-sm hover:shadow-md transition backdrop-blur"
              >
                Lihat Semua Menu
              </button>
            </div>

            {/* Feature Highlights / Badges */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-emerald-200/80 max-w-lg mx-auto lg:mx-0">
              <div className="flex flex-col items-center lg:items-start bg-white/60 backdrop-blur p-3 rounded-2xl border border-emerald-100 shadow-xs">
                <span className="text-xl sm:text-2xl font-black text-emerald-600">100%</span>
                <span className="text-xs text-slate-600 font-bold">Buah Murni Alami</span>
              </div>
              <div className="flex flex-col items-center lg:items-start bg-white/60 backdrop-blur p-3 rounded-2xl border border-amber-100 shadow-xs">
                <span className="text-xl sm:text-2xl font-black text-amber-500">4.9 ★</span>
                <span className="text-xs text-slate-600 font-bold">Rating Pelanggan</span>
              </div>
              <div className="flex flex-col items-center lg:items-start bg-white/60 backdrop-blur p-3 rounded-2xl border border-emerald-100 shadow-xs">
                <span className="text-xl sm:text-2xl font-black text-emerald-700">Gunungpati</span>
                <span className="text-xs text-slate-600 font-bold">Semarang Kirim Cepat</span>
              </div>
            </div>

          </div>

          {/* Right Visual Showcase Cards */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            {/* Background Colorful Glow Backdrop Ring */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 via-amber-400 to-rose-400 rounded-3xl blur-2xl opacity-40 transform rotate-3 scale-105" />

            {/* Main Featured Banner Card */}
            <div className="relative w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl p-4 shadow-2xl border-2 border-emerald-100 group">
              
              <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden shadow-inner">
                <img
                  src="/paket_hemat_syafa.jpg"
                  alt="Paket Hemat Sehat Syafa"
                  className="w-full h-full object-cover object-[center_68%] group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-5 text-white">
                  <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider px-3 py-1 rounded-full w-fit mb-1.5 shadow">
                    TERLARIS SYAFA
                  </span>
                  <h3 className="text-2xl font-black text-white">Paket Hemat Sehat</h3>
                </div>
              </div>

              {/* Floating Highlight Badge 1 */}
              <div className="absolute -top-4 -left-4 bg-white/95 backdrop-blur-md border-2 border-emerald-200 p-3 rounded-2xl shadow-xl flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-md">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Higienis & Alami</p>
                  <p className="text-[10px] text-emerald-700 font-extrabold">Kemasan Box Khas Syafa</p>
                </div>
              </div>

              {/* Floating Highlight Badge 2 */}
              <div className="absolute -bottom-7 -right-4 bg-white/95 backdrop-blur-md border-2 border-amber-200 p-3 rounded-2xl shadow-xl flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-500 flex items-center justify-center text-slate-950 shadow-md">
                  <Star className="w-5 h-5 fill-slate-950 text-slate-950" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Rp 23.000 - 24.000</p>
                  <p className="text-[10px] text-amber-700 font-extrabold">Harga Ramah Pelajar</p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
