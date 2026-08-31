const orderModel = require('../models/OrderModel');
const productModel = require('../models/ProductModel');
const userModel = require('../models/UserModel');

function getSingleJuicePrice(juiceName) {
  if (!juiceName) return 9000;
  const name = juiceName.toLowerCase();
  if (name.includes('melon') || name.includes('jambu') || name.includes('jeruk')) return 8000;
  return 9000;
}

function getComboPrice(variantName) {
  if (!variantName) return 24000;
  const v = variantName.toLowerCase();
  if (v.includes('melon') || v.includes('jambu') || v.includes('jeruk')) return 23000;
  return 24000;
}

function getThreeJuiceComboPriceFromVariant(variantStr) {
  if (!variantStr) return 21000;
  const parts = variantStr.split(',');
  let sum = 0;
  for (const part of parts) {
    sum += getSingleJuicePrice(part);
  }
  if (sum === 0) sum = 24000;
  return Math.max(0, sum - 3000);
}

function getTwoJuiceSaladComboPriceFromVariant(variantStr) {
  if (!variantStr) return 30000;
  const parts = variantStr.split(',');
  let sum = 18000;
  for (const part of parts) {
    sum += getSingleJuicePrice(part);
  }
  if (sum === 18000) sum = 34000;
  return Math.max(0, sum - 4000);
}

class OrderService {
  async createOrder(userPayload, payload) {
    const {
      items,
      recipient_name,
      recipient_phone,
      address,
      kecamatan,
      shipping_method,
      payment_method,
      notes,
      shipping_cost,
      discount_amount,
      proof_image
    } = payload;

    if (!items || !items.length || !recipient_name || !recipient_phone || !address) {
      throw { status: 400, message: 'Lengkapi semua data penerima dan alamat pengiriman.' };
    }

    let userId = userPayload.id;
    const existingUser = userModel.findById(userId);
    if (!existingUser) {
      const userByEmail = userModel.findByEmail(userPayload.email);
      if (userByEmail) {
        userId = userByEmail.id;
      } else {
        const firstCustomer = userModel.findFirstCustomer();
        if (firstCustomer) userId = firstCustomer.id;
      }
    }

    let itemNotes = [];
    for (const item of items) {
      if (item.variant) {
        itemNotes.push(`${item.name || 'Paket'}: ${item.variant}`);
      }
    }
    let combinedNotes = notes || '';
    if (itemNotes.length > 0) {
      combinedNotes += (combinedNotes ? ' | ' : '') + 'Pilihan Varian: ' + itemNotes.join(', ');
    }

    let fullAddress = address;
    if (kecamatan && !fullAddress.includes(kecamatan)) {
      fullAddress += `, Kec. ${kecamatan}`;
    }
    if (!fullAddress.toLowerCase().includes('semarang')) {
      fullAddress += ', Kota Semarang';
    }

    let itemsTotal = 0;
    let processedItems = [];

    for (const item of items) {
      const product = productModel.findById(item.product_id);
      let itemPrice = item.price;

      if (product && (product.name.includes('Sehat 2') || product.name.includes('2 Jus'))) {
        itemPrice = getTwoJuiceSaladComboPriceFromVariant(item.variant);
      } else if (product && (product.name.includes('3 Paket') || product.name.includes('3 Jus'))) {
        itemPrice = getThreeJuiceComboPriceFromVariant(item.variant);
      } else if (product && (product.name.includes('Paket Hemat') || product.name.includes('Combo'))) {
        itemPrice = getComboPrice(item.variant);
      } else if (product) {
        itemPrice = (product.discount_price > 0) ? product.discount_price : product.price;
      }

      const subtotal = itemPrice * item.quantity;
      itemsTotal += subtotal;

      processedItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        price: itemPrice,
        subtotal,
        product
      });
    }

    const calcShipping = parseFloat(shipping_cost || 0);
    const calcDiscount = parseFloat(discount_amount || 0);
    const grandTotal = Math.max(0, itemsTotal + calcShipping - calcDiscount);
    const orderNumber = 'ORD-' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 100);
    const initialOrderStatus = (payment_method && payment_method.includes('Cash')) ? 'processing' : 'waiting_payment';
    const initialPaymentStatus = 'pending';

    const orderData = {
      user_id: userId,
      order_number: orderNumber,
      total: grandTotal,
      shipping_cost: calcShipping,
      discount: calcDiscount,
      payment_method: payment_method || 'Transfer Bank',
      shipping_method: shipping_method || 'Kurir Lokal Semarang',
      payment_status: initialPaymentStatus,
      order_status: initialOrderStatus,
      address: fullAddress,
      recipient_name,
      recipient_phone,
      notes: combinedNotes,
      proof_image: proof_image || ''
    };

    const orderId = orderModel.createOrderTransaction(orderData, processedItems);
    const createdOrder = orderModel.findDetailedById(orderId);

    return {
      message: 'Pesanan berhasil dibuat!',
      order: createdOrder
    };
  }

  async getMyOrders(userId) {
    const orders = orderModel.findByUserId(userId);
    return { orders };
  }

  async completeOrder(orderId, userPayload) {
    const order = orderModel.findById(orderId);
    if (!order) {
      throw { status: 404, message: 'Pesanan tidak ditemukan.' };
    }
    if (order.user_id !== userPayload.id && userPayload.role !== 'admin') {
      throw { status: 403, message: 'Akses ditolak.' };
    }
    if (order.payment_status === 'rejected') {
      throw { status: 400, message: 'Bukti pembayaran ditolak. Silakan unggah bukti baru atau batalkan pesanan.' };
    }

    orderModel.completeOrder(order.id);
    return { message: 'Pesanan telah diselesaikan! Terima kasih sudah berbelanja di Syafa Salad & Juice.' };
  }

  async cancelOrder(orderId, userPayload, reason) {
    if (!reason || !reason.trim()) {
      throw { status: 400, message: 'Alasan pembatalan wajib diisi.' };
    }

    const order = orderModel.findById(orderId);
    if (!order) {
      throw { status: 404, message: 'Pesanan tidak ditemukan.' };
    }
    if (order.user_id !== userPayload.id && userPayload.role !== 'admin') {
      throw { status: 403, message: 'Akses ditolak.' };
    }

    if (order.payment_status === 'verified' || ['processing', 'ready_for_shipment', 'shipped', 'completed'].includes(order.order_status)) {
      throw { status: 400, message: 'Pesanan yang sudah dikonfirmasi atau diproses tidak dapat dibatalkan.' };
    }

    const cancelledBy = userPayload.role === 'admin' ? 'admin' : 'pembeli';
    orderModel.cancelOrder(order.id, cancelledBy, reason.trim());

    if (order.order_status !== 'cancelled') {
      const items = orderModel.getOrderItems(order.id);
      for (const item of items) {
        productModel.incrementStock(item.product_id, item.quantity);
      }
    }

    return { message: 'Pesanan telah dibatalkan.' };
  }

  async getOrderById(orderId, userPayload) {
    const order = orderModel.findDetailedById(orderId);
    if (!order) {
      throw { status: 404, message: 'Pesanan tidak ditemukan.' };
    }
    if (userPayload.role !== 'admin' && order.user_id !== userPayload.id) {
      throw { status: 403, message: 'Akses ditolak.' };
    }
    return { order };
  }

  async uploadPaymentProof(orderId, userPayload, proofImage) {
    if (!proofImage) {
      throw { status: 400, message: 'Bukti pembayaran wajib diunggah.' };
    }

    const order = orderModel.findById(orderId);
    if (!order) {
      throw { status: 404, message: 'Pesanan tidak ditemukan.' };
    }
    if (order.user_id !== userPayload.id && userPayload.role !== 'admin') {
      throw { status: 403, message: 'Akses ditolak.' };
    }

    orderModel.updatePaymentProof(order.id, proofImage, order.payment_method, order.total);
    return { message: 'Bukti pembayaran berhasil diunggah! Menunggu verifikasi admin.' };
  }

  async getAllAdminOrders(filters) {
    const orders = orderModel.findAllAdmin(filters);
    return { orders };
  }

  async updateOrderStatus(orderId, payload) {
    const order = orderModel.findById(orderId);
    if (!order) {
      throw { status: 404, message: 'Pesanan tidak ditemukan.' };
    }

    const newOrderStat = payload.order_status || order.order_status;
    const newPayStat = payload.payment_status || order.payment_status;
    const cancelledBy = newOrderStat === 'cancelled' ? (order.cancelled_by || 'admin') : null;
    const reasonText = payload.cancel_reason || order.cancel_reason || 'Dibatalkan oleh admin';

    orderModel.updateStatus(order.id, {
      order_status: newOrderStat,
      payment_status: newPayStat,
      cancelled_by: cancelledBy,
      cancel_reason: reasonText
    });

    if (newOrderStat === 'cancelled' && order.order_status !== 'cancelled') {
      const items = orderModel.getOrderItems(order.id);
      for (const item of items) {
        productModel.incrementStock(item.product_id, item.quantity);
      }
    }

    return { message: 'Status pesanan berhasil diperbarui!' };
  }

  async verifyPayment(orderId, action, nextStatus) {
    const order = orderModel.findById(orderId);
    if (!order) {
      throw { status: 404, message: 'Pesanan tidak ditemukan.' };
    }

    orderModel.verifyPayment(order.id, action, nextStatus);

    if (action === 'approve') {
      const targetStatus = nextStatus || 'processing';
      return { message: `Pembayaran diverifikasi! Status pesanan diubah ke: ${targetStatus}.` };
    } else {
      return { message: 'Bukti pembayaran ditolak. Meminta customer upload ulang atau batalkan pesanan.' };
    }
  }
}

module.exports = new OrderService();
