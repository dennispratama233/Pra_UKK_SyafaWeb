import React, { useState } from 'react';
import { Star, Plus, Eye, Sparkles } from 'lucide-react';
import { formatRupiah } from '../utils/formatter';
import { useCart } from '../context/CartContext';
import PromoTimer from './PromoTimer';

export default function ProductCard({ product, onViewDetail }) {
  const { addToCart } = useCart();
  const [promoExpired, setPromoExpired] = useState(false);

  // Check if promo timer has expired
  const isPromoActive = product.promo_ends_at && new Date(product.promo_ends_at).getTime() > Date.now() && !promoExpired;
  const isDiscounted = (product.discount_price > 0 && product.discount_price < product.price) && (!product.promo_ends_at || isPromoActive);
  const currentPrice = isDiscounted ? product.discount_price : product.price;

  const isComboProduct = product.name?.toLowerCase().includes('paket') || product.name?.toLowerCase().includes('combo') || product.category_name?.toLowerCase().includes('paket');

  return (
    <div className="group bg-white/95 backdrop-blur rounded-3xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-2xl hover:border-emerald-400 transition-all duration-300 flex flex-col justify-between transform hover:-translate-y-1.5 relative text-slate-800">
      
      {/* Product Image Showcase Container */}
      <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100">
        <img
          src={product.image || 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80'}
          alt={product.name}
          className={`w-full h-full object-cover group-hover:scale-108 transition duration-500 ${
            product.image?.includes('jus_melon') || product.image?.includes('jus_jambu') || product.image?.includes('jus_mangga') || product.image?.includes('jus_jeruk') || product.image?.includes('jus_naga') || product.image?.includes('jus_alpukat') || product.image?.includes('salad_buah') || product.image?.includes('paket_hemat') || product.image?.includes('tiga_paket_jus') || product.name?.toLowerCase().includes('melon') || product.name?.toLowerCase().includes('jambu') || product.name?.toLowerCase().includes('mangga') || product.name?.toLowerCase().includes('jeruk') || product.name?.toLowerCase().includes('naga') || product.name?.toLowerCase().includes('alpukat') || product.name?.toLowerCase().includes('salad') || product.name?.toLowerCase().includes('paket') || product.name?.toLowerCase().includes('3 paket')
              ? 'object-[center_68%]'
              : 'object-[42%_15%]'
          }`}
        />

        {/* Promo / Combo Tag Badges */}
        {isComboProduct ? (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-emerald-600 to-amber-500 text-white font-black text-[10px] uppercase px-3 py-1 rounded-full shadow-md flex items-center space-x-1 z-10">
            <Sparkles className="w-3 h-3 text-amber-200" />
            <span>BEBAS PILIH JUS</span>
          </div>
        ) : isDiscounted ? (
          <div className="absolute top-3 left-3 z-10">
            {product.promo_ends_at && isPromoActive ? (
              <PromoTimer promoEndsAt={product.promo_ends_at} onExpire={() => setPromoExpired(true)} />
            ) : (
              <div className="bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-[10px] uppercase px-3 py-1 rounded-full shadow-md">
                HEMAT
              </div>
            )}
          </div>
        ) : null}

        {/* Stock Status Badge */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center z-20">
            <span className="bg-rose-600 text-white font-extrabold text-xs px-3 py-1 rounded-full shadow">
              Stok Habis
            </span>
          </div>
        )}

        {/* Quick View Button Overlay */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition duration-300 z-10">
          <button
            onClick={() => onViewDetail(product)}
            className="p-2.5 bg-white/95 text-slate-800 rounded-2xl shadow-lg hover:bg-emerald-600 hover:text-white transition backdrop-blur"
            title="Lihat Detail Produk"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 bg-white">
        
        <div className="space-y-1.5">
          {/* Category Tag & Rating */}
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              {product.category_name || 'Syafa Special'}
            </span>
            <div className="flex items-center space-x-1 font-black text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{Number(product.rating || 5.0).toFixed(1)}</span>
            </div>
          </div>

          {/* Product Name */}
          <h3
            onClick={() => onViewDetail(product)}
            className="font-black text-slate-900 text-base group-hover:text-emerald-700 transition cursor-pointer line-clamp-1 pt-0.5 leading-snug"
          >
            {product.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">
            {product.description}
          </p>
        </div>

        {/* Price & Action Button Footer */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 min-w-0">
          
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-slate-400 font-bold block leading-none mb-1">Harga:</span>
            <div className="flex items-baseline space-x-1 flex-wrap">
              <span className="text-base sm:text-lg font-black text-emerald-700 leading-none">
                {formatRupiah(currentPrice)}
              </span>
              {isDiscounted && (
                <span className="text-[10px] text-slate-400 line-through font-bold">
                  {formatRupiah(product.price)}
                </span>
              )}
            </div>
          </div>

          <button
            disabled={product.stock <= 0}
            onClick={() => {
              if (isComboProduct) {
                onViewDetail(product);
              } else {
                addToCart(product, 1);
              }
            }}
            className="px-3 py-2.5 bg-gradient-to-r from-emerald-600 to-amber-500 hover:from-emerald-700 hover:to-amber-600 text-white font-black text-xs rounded-2xl shadow-md hover:shadow-lg transition transform active:scale-95 flex items-center space-x-1 shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isComboProduct ? 'Pilih Paket' : 'Tambah'}</span>
          </button>

        </div>

      </div>

    </div>
  );
}
