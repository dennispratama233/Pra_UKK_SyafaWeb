import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';
import { api } from '../services/api';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('syafa_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { addToast } = useToast();

  useEffect(() => {
    localStorage.setItem('syafa_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1, variant = '') => {
    const itemKey = `${product.id}_${variant}`;

    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.key === itemKey || (item.product_id === product.id && item.variant === variant));
      if (existing) {
        return prevItems.map((item) =>
          (item.key === itemKey || (item.product_id === product.id && item.variant === variant))
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        const itemPrice = product.discount_price > 0 ? product.discount_price : product.price;
        return [
          ...prevItems,
          {
            key: itemKey,
            product_id: product.id,
            name: product.name,
            variant: variant,
            price: itemPrice,
            original_price: product.price,
            image: product.image,
            size_info: product.size_info,
            stock: product.stock,
            quantity: quantity,
          },
        ];
      }
    });

    const msg = variant
      ? `"${product.name} (${variant})" ditambahkan ke keranjang!`
      : `"${product.name}" ditambahkan ke keranjang!`;

    addToast(msg, 'success');
  };

  const updateQuantity = (itemKey, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemKey);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.key === itemKey || item.product_id === itemKey) {
          if (newQuantity > item.stock) {
            addToast(`Stok maksimal untuk ${item.name} adalah ${item.stock}`, 'error');
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const removeFromCart = (itemKey) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.key !== itemKey && item.product_id !== itemKey));
    addToast('Produk dihapus dari keranjang', 'info');
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedPromo(null);
    setDiscountAmount(0);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const applyVoucher = async (code) => {
    if (!code) {
      setAppliedPromo(null);
      setDiscountAmount(0);
      return;
    }

    try {
      const res = await api.checkPromotion(code, subtotal);
      setAppliedPromo(res.promo);
      setDiscountAmount(res.discountAmount);
      addToast(res.message, 'success');
      return res;
    } catch (error) {
      setAppliedPromo(null);
      setDiscountAmount(0);
      addToast(error.message, 'error');
      throw error;
    }
  };

  const removeVoucher = () => {
    setAppliedPromo(null);
    setDiscountAmount(0);
    addToast('Voucher dilepas.', 'info');
  };

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        appliedPromo,
        discountAmount,
        applyVoucher,
        removeVoucher,
        isCartOpen,
        setIsCartOpen,
        totalItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
