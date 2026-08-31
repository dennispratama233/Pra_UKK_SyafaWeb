import React, { useEffect, useState } from 'react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import StoreLocationCard from '../components/StoreLocationCard';
import { api } from '../services/api';
import { ShieldCheck, Truck, Sparkles, Heart, RefreshCw, Star, CheckCircle, ChevronRight, Tag, ArrowRight } from 'lucide-react';

export default function HomePage({ onNavigate, onViewDetail }) {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getCategories(), api.getProducts({ limit: 8 })])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.categories || []);
        setFeaturedProducts(prodRes.products || []);
      })
      .catch((err) => console.error('Error fetching home data:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-12 pb-16">
      
      {/* Hero Header Section */}
      <Hero onExploreMenu={() => onNavigate('menu')} />

      {/* SECTION 1: Kategori Pilihan (Vibrant Pastel Gradient Background) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-100/90 via-amber-50/90 to-lime-100/90 rounded-3xl p-6 sm:p-8 border border-emerald-200/80 shadow-md relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 relative z-10 gap-2">
            <div>
              <span className="text-xs font-black text-emerald-700 tracking-wider uppercase bg-emerald-200/60 px-3 py-1 rounded-full">
                KATEGORI PILIHAN
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                Pilih Menu Favoritmu
              </h2>
            </div>

            <button
              onClick={() => onNavigate('menu')}
              className="text-xs font-black text-brand-700 hover:text-brand-800 flex items-center space-x-1 hover:underline"
            >
              <span>Lihat Semua Kategori</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 relative z-10">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => onNavigate('menu', { categoryId: cat.id })}
                className="group bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-emerald-100 shadow-sm hover:shadow-xl hover:border-brand-400 transition-all duration-300 cursor-pointer text-center transform hover:-translate-y-1"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl overflow-hidden mb-3 shadow-md group-hover:scale-105 transition">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-extrabold text-slate-800 text-xs sm:text-sm group-hover:text-brand-600 transition">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 font-medium">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 2: Promo Spesial Banner (Colorful High-Energy Banner) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-700 via-amber-500 to-emerald-600 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8">
          
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-4 max-w-xl text-center lg:text-left relative z-10">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-3.5 py-1 rounded-full text-xs font-black">
              <Tag className="w-4 h-4 text-amber-300" />
              <span>PROMO SPESIAL HARI INI</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              Gunakan Kode Voucher <span className="underline decoration-amber-300 underline-offset-4">SYAFA10</span> Untuk Diskon 10%!
            </h2>

            <p className="text-xs sm:text-sm text-brand-100 font-medium leading-relaxed">
              Dapatkan potongan belanja instan untuk pembelian Salad Buah Segar dan Jus Murni tanpa minimum pesanan yang rumit.
            </p>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('menu')}
                className="px-8 py-3.5 bg-white hover:bg-amber-50 text-brand-800 font-black text-xs sm:text-sm rounded-2xl shadow-xl hover:shadow-2xl transition transform hover:scale-105 inline-flex items-center space-x-2"
              >
                <span>Klaim Diskon & Pesan</span>
                <ArrowRight className="w-4 h-4 text-amber-600" />
              </button>
            </div>
          </div>

          <div className="relative w-full max-w-xs lg:max-w-sm rounded-2xl overflow-hidden shadow-2xl border-4 border-white/30 transform hover:scale-105 transition duration-500">
            <img src="/promo_spesial_syafa.jpg" alt="Promo Spesial Syafa Salad & Juice" className="w-full h-56 sm:h-64 object-cover object-[center_65%]" />
            <div className="absolute top-3 right-3 bg-amber-400 text-slate-950 font-black text-xs px-3 py-1 rounded-full shadow">
              Kombinasi Hemat
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 3: Menu Rekomendasi Terlaris (Deep Vibrant Emerald-Teal Background) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
          <div className="absolute bottom-0 left-10 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 relative z-10 gap-4">
            <div>
              <div className="inline-flex items-center space-x-1.5 bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Paling Banyak Dipesan</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Menu Favorit Syafa Salad & Juice
              </h2>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Dibuat langsung saat ada pesanan demi menjaga rasa segar & kualitas nutrisi.
              </p>
            </div>

            <button
              onClick={() => onNavigate('menu')}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-600 hover:to-amber-600 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition transform hover:scale-105"
            >
              Lihat Menu Lengkap
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs font-semibold">
              Memuat daftar produk favorit...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetail={onViewDetail}
                />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* SECTION 4: Keunggulan Syafa (Colorful Cards Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-black text-emerald-700 tracking-wider uppercase bg-emerald-100 px-3.5 py-1 rounded-full">
            MENGAPA MEMILIH KAMI?
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            Keunggulan Syafa Salad & Juice
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 p-6 rounded-3xl border border-emerald-200 shadow-sm hover:shadow-md transition text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">Buah Segar Berkualitas</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Buah-buahan pilihan yang dipotong & diolah langsung setiap hari tanpa pemanis buatan berlebih.
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 p-6 rounded-3xl border border-amber-200 shadow-sm hover:shadow-md transition text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Truck className="w-7 h-7" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">Pengiriman Area Semarang</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Khusus pengiriman cepat area Kota Semarang (Gunungpati, Tembalang, Banyumanik, dll) agar produk tetap dingin.
            </p>
          </div>

          <div className="bg-gradient-to-br from-pink-50 to-pink-100/60 p-6 rounded-3xl border border-pink-200 shadow-sm hover:shadow-md transition text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-pink-500 text-white flex items-center justify-center shadow-lg shadow-pink-500/30">
              <Heart className="w-7 h-7" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">Harga Terjangkau Pelajar</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Harga hemat mulai Rp 15.000 dengan porsi melimpah cocok untuk konsumsi harian & event UKK.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5: Outlet Location Info Card */}
      <StoreLocationCard />

    </div>
  );
}
