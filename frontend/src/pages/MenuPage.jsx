import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';
import { Search, SlidersHorizontal, Sparkles, Tag, Flame, Star, ShoppingBag } from 'lucide-react';

export default function MenuPage({ initialCategoryId, searchTerm, onSearchChange, onViewDetail }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId || '');
  const [sortOption, setSortOption] = useState('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {
      status: 'active',
      ...(selectedCategory && { category_id: selectedCategory }),
      ...(searchTerm && { search: searchTerm }),
      ...(sortOption && { sort: sortOption }),
    };

    api.getProducts(params)
      .then((res) => setProducts(res.products || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchTerm, sortOption]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner - Joyful Tropical Gradient */}
      <div className="bg-gradient-to-r from-emerald-600 via-amber-500 via-brand-600 to-rose-500 rounded-3xl p-8 sm:p-10 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Decorative Floating Glowing Circles */}
        <div className="absolute -top-10 -left-10 w-64 h-64 bg-white/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 text-center md:text-left relative z-10">
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-3.5 py-1 rounded-full text-xs font-black shadow">
            <Sparkles className="w-4 h-4 text-amber-200 animate-spin" />
            <span>KATALOG SESEGAR ALAM</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Menu Syafa Salad & Jus Segar
          </h1>

          <p className="text-xs sm:text-sm text-emerald-50 max-w-xl font-semibold leading-relaxed">
            Pilih dari berbagai kombinasi salad buah segar, dan jus buah murni.
          </p>
        </div>

        {/* Search Bar inside Banner */}
        <div className="relative w-full md:w-80 relative z-10">
          <input
            type="text"
            placeholder="Cari jus alpukat, salad buah..."
            value={searchTerm || ''}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3.5 bg-white/95 backdrop-blur text-slate-800 rounded-2xl text-xs font-bold placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-300 shadow-xl border-2 border-white/50"
          />
          <Search className="w-4.5 h-4.5 text-brand-600 absolute left-3.5 top-4" />
        </div>

      </div>

      {/* Filter Category Pills & Sort Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur p-4 rounded-3xl border border-emerald-100 shadow-xs">
        
        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black whitespace-nowrap transition transform hover:scale-105 ${
              selectedCategory === ''
                ? 'bg-gradient-to-r from-emerald-600 to-amber-500 text-white shadow-md shadow-emerald-600/30'
                : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200'
            }`}
          >
            🍹 Semua Menu
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-black whitespace-nowrap transition transform hover:scale-105 ${
                  isSelected
                    ? 'bg-gradient-to-r from-emerald-600 to-amber-500 text-white shadow-md shadow-emerald-600/30'
                    : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Sort Selector */}
        <div className="flex items-center space-x-2 shrink-0 self-end md:self-auto">
          <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-black text-slate-700">Urutkan:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="bg-slate-50 border border-emerald-200 text-slate-800 text-xs font-extrabold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
          >
            <option value="newest">Produk Terbaru 🌟</option>
            <option value="price_asc">Harga Termurah 🏷️</option>
            <option value="price_desc">Harga Termahal 💎</option>
            <option value="rating_desc">Rating Tertinggi ⭐</option>
            <option value="best_seller">Paling Laris 🔥</option>
          </select>
        </div>

      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-80 bg-slate-200/70 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white/90 backdrop-blur rounded-3xl p-12 text-center border border-slate-100 shadow-card max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-3xl shadow-sm">
            🔍
          </div>
          <h3 className="font-black text-slate-800 text-lg">Menu Tidak Ditemukan</h3>
          <p className="text-xs text-slate-500 font-semibold">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('');
              onSearchChange('');
            }}
            className="px-5 py-2.5 bg-emerald-600 text-white font-extrabold text-xs rounded-2xl shadow-md hover:bg-emerald-700 transition"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetail={onViewDetail}
            />
          ))}
        </div>
      )}

    </div>
  );
}
