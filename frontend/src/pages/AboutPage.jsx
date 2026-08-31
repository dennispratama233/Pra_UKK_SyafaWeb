import React from 'react';
import { Leaf, ShieldCheck, Heart, Award, Smile, CheckCircle2, Sparkles, Star, MapPin } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header Banner - Tropical Joyful Gradient */}
      <div className="bg-gradient-to-r from-emerald-600 via-amber-500 via-brand-600 to-rose-500 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden text-center space-y-4">
        
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-4 py-1.5 rounded-full text-xs font-black shadow relative z-10">
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span>TENTANG SYAFA SALAD & JUICE</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight relative z-10">
          Rasakan Sensasi Segar & <span className="underline decoration-amber-300 underline-offset-4">Penuh Ceria!</span>
        </h1>

        <p className="text-xs sm:text-base text-emerald-50 max-w-2xl mx-auto font-semibold leading-relaxed relative z-10">
          Berawal dari semangat menghadirkan makanan & minuman sehat bernutrisi tinggi yang lezat, menyegarkan, dan terjangkau untuk seluruh masyarakat Sukorejo, Gunung Pati, Kota Semarang.
        </p>
      </div>

      {/* Visi & Misi Cards - Colorful Pastel Gradients */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-gradient-to-br from-emerald-100/80 via-white to-emerald-50 p-8 rounded-3xl border border-emerald-200 shadow-md space-y-3 relative overflow-hidden">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-emerald-600/30">
            🎯
          </div>
          <h3 className="font-black text-slate-900 text-2xl">Visi Kami</h3>
          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
            Menjadi pelopor outlet e-commerce salad buah & jus murni nomor 1 pilihan pelajar, mahasiswa, dan keluarga yang dikenal atas kesegaran alami, kebersihan higienis, dan rasa yang menghadirkan kebahagiaan.
          </p>
        </div>

        <div className="bg-gradient-to-br from-amber-100/80 via-white to-amber-50 p-8 rounded-3xl border border-amber-200 shadow-md space-y-3 relative overflow-hidden">
          <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg shadow-amber-500/30">
            🚀
          </div>
          <h3 className="font-black text-slate-900 text-2xl">Misi Utama Kami</h3>
          <ul className="text-xs sm:text-sm text-slate-700 font-semibold space-y-2.5">
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Menyajikan buah-buahan segar 100% murni tanpa pengawet buatan.</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Menjaga racikan salad buah & jus murni segar yang khas dan diminati semua kalangan.</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Memberikan harga ramah kantong pelajar dengan porsi melimpah.</span>
            </li>
          </ul>
        </div>

      </div>

      {/* 6 Keunggulan Utama Grid */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black text-emerald-700 tracking-wider uppercase bg-emerald-100 px-3.5 py-1 rounded-full">
            NUTRISI & RASA TERJAGA
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            6 Keunggulan Produk Syafa
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[
            { title: 'Bahan 100% Segar Alami', desc: 'Diolah langsung dari buah segar pilihan setiap hari.', color: 'from-emerald-500 to-emerald-600', icon: '🥑' },
            { title: 'Dibuat Saat Dipesan (Fresh Made)', desc: 'Menjamin kualitas rasa & kandungan vitamin tetap terjaga.', color: 'from-amber-500 to-amber-600', icon: '⚡' },
            { title: 'Tanpa Pengawet Buatan', desc: 'Aman dikonsumsi anak-anak, pelajar, hingga orang tua.', color: 'from-pink-500 to-pink-600', icon: '🌱' },
            { title: 'Harga Ramah Pelajar', desc: 'Pilihan porsi pas di kantong dengan kualitas bintang lima.', color: 'from-purple-500 to-purple-600', icon: '🏷️' },
            { title: 'Pelayanan Cepat & Ramah', desc: 'Proses order online yang mudah & pengiriman kilat.', color: 'from-sky-500 to-sky-600', icon: '🚀' },
            { title: 'Ultra Higienis Kemasan Box', desc: 'Dapur pembuatan disterilkan secara berkala demi kebersihan.', color: 'from-rose-500 to-rose-600', icon: '✨' },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white/90 backdrop-blur p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition transform hover:-translate-y-1 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-r ${item.color} text-white flex items-center justify-center font-black text-lg shadow-md`}>
                  {item.icon}
                </div>
                <span className="text-xs font-black text-slate-400">#0{idx + 1}</span>
              </div>
              <h4 className="font-black text-slate-900 text-base">{item.title}</h4>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
