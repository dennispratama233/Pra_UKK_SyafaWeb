import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, Check, ShieldCheck, Heart, Sparkles, MessageSquare, GlassWater, Tag } from 'lucide-react';
import { formatRupiah, formatDate, getComboPrice, getSingleJuicePrice, getThreeJuiceComboPrice, getTwoJuiceSaladComboPrice } from '../utils/formatter';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import PromoTimer from './PromoTimer';

const JUICE_VARIANTS_WITH_PRICES = [
  { name: 'Jus Alpukat', price: 15000, comboPrice: 30000 },
  { name: 'Jus Jeruk', price: 15000, comboPrice: 30000 },
  { name: 'Jus Mangga', price: 16000, comboPrice: 32000 },
  { name: 'Jus Melon', price: 15000, comboPrice: 30000 },
  { name: 'Jus Jambu', price: 16000, comboPrice: 32000 },
  { name: 'Jus Naga', price: 17000, comboPrice: 33000 },
];

export default function ProductDetailModal({ product, onClose, onBuyNow }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedJuice, setSelectedJuice] = useState('Jus Alpukat');

  // Multi-Juice combo states
  const [juice1, setJuice1] = useState('Jus Alpukat');
  const [juice2, setJuice2] = useState('Jus Mangga');
  const [juice3, setJuice3] = useState('Jus Naga');

  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const { addToCart } = useCart();

  const isTwoJuiceSaladCombo = product?.name?.toLowerCase().includes('sehat 2') || product?.name?.toLowerCase().includes('2 jus');
  const isThreeJuiceCombo = product?.name?.toLowerCase().includes('3 paket') || product?.name?.toLowerCase().includes('3 jus');
  const isComboProduct = product?.name?.toLowerCase().includes('paket') || product?.name?.toLowerCase().includes('combo') || product?.category_name?.toLowerCase().includes('paket');

  const isDiscounted = !isComboProduct && product?.discount_price > 0 && product?.discount_price < product?.price;

  const sumThreeJuicePrice = getSingleJuicePrice(juice1) + getSingleJuicePrice(juice2) + getSingleJuicePrice(juice3);
  const sumTwoJuiceSaladPrice = 20000 + getSingleJuicePrice(juice1) + getSingleJuicePrice(juice2);

  const currentPrice = isTwoJuiceSaladCombo
    ? getTwoJuiceSaladComboPrice(juice1, juice2)
    : (isThreeJuiceCombo
        ? getThreeJuiceComboPrice(juice1, juice2, juice3)
        : (isComboProduct
            ? getComboPrice(selectedJuice)
            : (isDiscounted ? product.discount_price : product.price)));

  useEffect(() => {
    if (product?.id) {
      api.getProductReviews(product.id)
        .then((res) => setReviews(res.reviews || []))
        .catch(() => setReviews([]))
        .finally(() => setLoadingReviews(false));
    }
  }, [product?.id]);

  if (!product) return null;

  const getVariantString = () => {
    if (isTwoJuiceSaladCombo) {
      return `Combo 1 Salad + 2 Botol: 1x ${juice1}, 1x ${juice2}`;
    }
    if (isThreeJuiceCombo) {
      return `3 Botol: 1x ${juice1}, 1x ${juice2}, 1x ${juice3}`;
    }
    if (isComboProduct) {
      return selectedJuice;
    }
    return '';
  };

  const handleAddToCartAction = () => {
    const variantStr = getVariantString();
    const productToCart = {
      ...product,
      price: currentPrice,
    };
    addToCart(productToCart, quantity, variantStr);
  };

  const handleBuyNowAction = () => {
    const variantStr = getVariantString();
    const productToCart = {
      ...product,
      price: currentPrice,
    };
    addToCart(productToCart, quantity, variantStr);
    onClose();
    if (onBuyNow) onBuyNow();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Header Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 backdrop-blur hover:bg-slate-200 text-slate-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Left Image & Info Details */}
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-100">
                <img
                  src={product.image || '/paket_hemat_sehat_2.jpg'}
                  alt={product.name}
                  className={`w-full h-72 md:h-80 object-cover ${
                    product.image?.includes('jus_melon') || product.image?.includes('jus_jambu') || product.image?.includes('jus_mangga') || product.image?.includes('jus_jeruk') || product.image?.includes('jus_naga') || product.image?.includes('jus_alpukat') || product.image?.includes('salad_buah') || product.image?.includes('paket_hemat') || product.image?.includes('tiga_paket_jus') || product.name?.toLowerCase().includes('melon') || product.name?.toLowerCase().includes('jambu') || product.name?.toLowerCase().includes('mangga') || product.name?.toLowerCase().includes('jeruk') || product.name?.toLowerCase().includes('naga') || product.name?.toLowerCase().includes('alpukat') || product.name?.toLowerCase().includes('salad') || product.name?.toLowerCase().includes('paket') || product.name?.toLowerCase().includes('3 paket')
                      ? 'object-[center_68%]'
                      : 'object-[center_25%]'
                  }`}
                />
                {isComboProduct ? (
                  <div className="absolute top-3 left-3 bg-emerald-600 text-white text-xs font-black px-3 py-1 rounded-full shadow flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    <span>KOMBO PAKET HEMAT</span>
                  </div>
                ) : product.promo_ends_at && new Date(product.promo_ends_at).getTime() > Date.now() ? (
                  <div className="absolute top-3 left-3 z-10">
                    <PromoTimer promoEndsAt={product.promo_ends_at} />
                  </div>
                ) : null}
              </div>

              {/* Porsi / Size (Under Photo) */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Ukuran / Porsi</p>
                <p className="text-xs font-bold text-slate-800 bg-white px-3 py-1.5 rounded-xl border border-slate-200 inline-block mt-1">
                  {product.size_info || 'Combo Paket Hemat'}
                </p>
              </div>

              {/* Description (Under Photo) */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Deskripsi Paket</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed font-medium">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Right Details */}
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  {product.category_name || 'Paket Hemat'}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 leading-tight pt-1">
                  {product.name}
                </h2>
                
                {/* Rating & Sold count */}
                <div className="flex items-center space-x-3 text-xs text-slate-500 pt-1">
                  <div className="flex items-center space-x-1 text-amber-500 font-bold">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>{Number(product.rating || 5.0).toFixed(1)}</span>
                  </div>
                  <span>•</span>
                  <span>Terjual {product.total_sold || 0} paket</span>
                  <span>•</span>
                  <span className="text-emerald-600 font-bold">Stok {product.stock}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-4 bg-gradient-to-r from-emerald-50 via-teal-50/50 to-amber-50/80 rounded-2xl border border-emerald-200/80 flex flex-col justify-center space-y-1">
                <span className="text-[11px] text-slate-500 font-extrabold uppercase tracking-wide block">
                  Total Harga Paket:
                </span>

                <div className="flex items-baseline space-x-3">
                  <span className="text-3xl font-black text-emerald-700">
                    {formatRupiah(currentPrice)}
                  </span>
                  {isTwoJuiceSaladCombo && sumTwoJuiceSaladPrice > currentPrice ? (
                    <span className="text-sm text-slate-400 line-through font-bold">
                      {formatRupiah(sumTwoJuiceSaladPrice)}
                    </span>
                  ) : isThreeJuiceCombo && sumThreeJuicePrice > currentPrice ? (
                    <span className="text-sm text-slate-400 line-through font-bold">
                      {formatRupiah(sumThreeJuicePrice)}
                    </span>
                  ) : product.price > currentPrice ? (
                    <span className="text-sm text-slate-400 line-through font-bold">
                      {formatRupiah(product.price)}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Multi Juice Selector for Paket Hemat Sehat 2 (1 Salad + 2 Juices) */}
              {isTwoJuiceSaladCombo ? (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center space-x-2 text-slate-800 font-extrabold text-xs">
                    <GlassWater className="w-4 h-4 text-emerald-600" />
                    <span>Pilih 2 Varian Rasa Jus Dalam Paket:</span>
                  </div>

                  <div className="space-y-2.5 text-xs font-semibold">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">🍹 Botol Jus #1:</label>
                      <select
                        value={juice1}
                        onChange={(e) => setJuice1(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        {JUICE_VARIANTS_WITH_PRICES.map((j) => (
                          <option key={j.name} value={j.name}>{j.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">🍹 Botol Jus #2:</label>
                      <select
                        value={juice2}
                        onChange={(e) => setJuice2(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        {JUICE_VARIANTS_WITH_PRICES.map((j) => (
                          <option key={j.name} value={j.name}>{j.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ) : isThreeJuiceCombo ? (
                /* Multi Juice Selector for 3 Paket Jus */
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center space-x-2 text-slate-800 font-extrabold text-xs">
                    <GlassWater className="w-4 h-4 text-emerald-600" />
                    <span>Pilih 3 Varian Rasa Jus Dalam Paket:</span>
                  </div>

                  <div className="space-y-2.5 text-xs font-semibold">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">🍹 Botol Jus #1:</label>
                      <select
                        value={juice1}
                        onChange={(e) => setJuice1(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        {JUICE_VARIANTS_WITH_PRICES.map((j) => (
                          <option key={j.name} value={j.name}>{j.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">🍹 Botol Jus #2:</label>
                      <select
                        value={juice2}
                        onChange={(e) => setJuice2(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        {JUICE_VARIANTS_WITH_PRICES.map((j) => (
                          <option key={j.name} value={j.name}>{j.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">🍹 Botol Jus #3:</label>
                      <select
                        value={juice3}
                        onChange={(e) => setJuice3(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        {JUICE_VARIANTS_WITH_PRICES.map((j) => (
                          <option key={j.name} value={j.name}>{j.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ) : isComboProduct ? (
                /* Single Juice Selection for Paket Hemat Sehat */
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center space-x-2 text-slate-800 font-extrabold text-xs">
                    <GlassWater className="w-4 h-4 text-emerald-600" />
                    <span>Pilih Varian Jus Buah Dalam Paket:</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {JUICE_VARIANTS_WITH_PRICES.map((item) => {
                      const isSelected = selectedJuice === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setSelectedJuice(item.name)}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left transition flex items-center justify-between ${
                            isSelected
                              ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-600/30'
                              : 'bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50'
                          }`}
                        >
                          <span className="font-extrabold">{isSelected ? '✓ ' : ''}{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Quantity Selector */}
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1.5">Jumlah Paket</p>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-200 rounded-l-xl font-bold"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 text-sm font-extrabold text-slate-800">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-200 rounded-r-xl font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-slate-400">
                    Subtotal: <strong className="text-slate-800">{formatRupiah(currentPrice * quantity)}</strong>
                  </span>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex space-x-3 pt-2">
                <button
                  disabled={product.stock <= 0}
                  onClick={handleAddToCartAction}
                  className="flex-1 py-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold rounded-2xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>+ Keranjang</span>
                </button>

                <button
                  disabled={product.stock <= 0}
                  onClick={handleBuyNowAction}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-amber-500 hover:from-emerald-700 hover:to-amber-600 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md transition"
                >
                  Beli Sekarang
                </button>
              </div>

            </div>

          </div>

          {/* Customer Reviews Section */}
          <div className="border-t border-slate-200 pt-6">
            <h4 className="text-base font-bold text-slate-800 flex items-center space-x-2 mb-4">
              <MessageSquare className="w-5 h-5 text-emerald-600" />
              <span>Ulasan & Rating Pelanggan ({reviews.length})</span>
            </h4>

            {loadingReviews ? (
              <p className="text-xs text-slate-400">Memuat ulasan...</p>
            ) : reviews.length === 0 ? (
              <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
                <p className="text-xs text-slate-500">Belum ada ulasan untuk produk ini. Jadilah yang pertama memberikan ulasan!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{rev.user_name}</span>
                      <span className="text-[10px] text-slate-400">{formatDate(rev.created_at)}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                        />
                      ))}
                    </div>
                    <p className="text-slate-600 pt-1">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
