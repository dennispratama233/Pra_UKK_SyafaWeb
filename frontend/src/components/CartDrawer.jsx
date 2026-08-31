import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, CheckCircle2 } from 'lucide-react';
import { formatRupiah } from '../utils/formatter';
import { useCart } from '../context/CartContext';

export default function CartDrawer({ onProceedCheckout }) {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    appliedPromo,
    discountAmount,
    applyVoucher,
    removeVoucher,
  } = useCart();

  const [voucherInput, setVoucherInput] = useState('');
  const [applying, setApplying] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyVoucher = async (e) => {
    e.preventDefault();
    if (!voucherInput.trim()) return;
    setApplying(true);
    try {
      await applyVoucher(voucherInput.trim());
      setVoucherInput('');
    } catch (e) {
    } finally {
      setApplying(false);
    }
  };

  const finalTotal = Math.max(0, subtotal - discountAmount);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Cart Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg">Keranjang Belanja</h3>
                <p className="text-xs text-slate-500">{cartItems.length} produk dipilih</p>
              </div>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-full hover:bg-slate-200 text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-24 h-24 rounded-full bg-brand-50 flex items-center justify-center text-4xl shadow-inner">
                  🥗
                </div>
                <div className="space-y-1 max-w-xs">
                  <h4 className="font-bold text-slate-800 text-base">Keranjangmu masih kosong</h4>
                  <p className="text-xs text-slate-500">
                    Yuk pilih menu jus buah segar dan salad spesial favoritmu sekarang!
                  </p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition"
                >
                  Lihat Menu Favorit
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.key || item.product_id}
                  className="flex items-center space-x-4 p-3 bg-slate-50 rounded-2xl border border-slate-100 hover:border-brand-200 transition"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-slate-800 text-sm truncate">{item.name}</h5>
                    {item.variant && (
                      <span className="inline-block text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md my-0.5">
                        🍹 {item.variant}
                      </span>
                    )}
                    <p className="text-[11px] text-slate-500">{item.size_info}</p>
                    <p className="text-xs font-extrabold text-brand-700 mt-0.5">
                      {formatRupiah(item.price)}
                    </p>
                  </div>

                  {/* Quantity & Delete */}
                  <div className="flex flex-col items-end space-y-2">
                    <button
                      onClick={() => removeFromCart(item.key || item.product_id)}
                      className="text-slate-400 hover:text-rose-600 transition"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-lg px-1.5 py-0.5">
                      <button
                        onClick={() => updateQuantity(item.key || item.product_id, item.quantity - 1)}
                        className="text-slate-600 hover:text-brand-600 font-bold px-1"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-slate-800 w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.key || item.product_id, item.quantity + 1)}
                        className="text-slate-600 hover:text-brand-600 font-bold px-1"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Voucher */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-4">
              
              {/* Voucher Form */}
              {appliedPromo ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Voucher {appliedPromo.code} Dipakai (-{formatRupiah(discountAmount)})</span>
                  </div>
                  <button
                    onClick={removeVoucher}
                    className="text-rose-600 font-bold hover:underline"
                  >
                    Lepas
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyVoucher} className="flex space-x-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Kode voucher (contoh: SYAFA10)"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs uppercase font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <Tag className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>
                  <button
                    type="submit"
                    disabled={applying || !voucherInput.trim()}
                    className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 disabled:opacity-50 transition"
                  >
                    Gunakan
                  </button>
                </form>
              )}

              {/* Order Calculation */}
              <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-200/60 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal Produk</span>
                  <span className="font-bold text-slate-800">{formatRupiah(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Diskon Promo</span>
                    <span>-{formatRupiah(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Bayar</span>
                  <span className="text-brand-700">{formatRupiah(finalTotal)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  onProceedCheckout();
                }}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-600 via-brand-500 to-brand-700 hover:from-brand-700 hover:to-brand-800 text-white font-extrabold text-sm shadow-xl shadow-brand-600/30 transition transform active:scale-98 flex items-center justify-center space-x-2"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
