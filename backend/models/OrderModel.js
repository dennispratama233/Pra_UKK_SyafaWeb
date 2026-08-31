const BaseModel = require('./BaseModel');

class OrderModel extends BaseModel {
  constructor() {
    super('orders');
  }

  createOrderTransaction(orderData, items) {
    const insertTransaction = this.db.transaction(() => {
      const result = this.db.prepare(`
        INSERT INTO orders (
          user_id, order_number, total, shipping_cost, discount,
          payment_method, shipping_method, payment_status, order_status,
          address, recipient_name, recipient_phone, notes, proof_image
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        orderData.user_id,
        orderData.order_number,
        orderData.total,
        orderData.shipping_cost,
        orderData.discount,
        orderData.payment_method,
        orderData.shipping_method,
        orderData.payment_status,
        orderData.order_status,
        orderData.address,
        orderData.recipient_name,
        orderData.recipient_phone,
        orderData.notes,
        orderData.proof_image
      );

      const orderId = result.lastInsertRowid;

      for (const item of items) {
        this.db.prepare(`
          INSERT INTO order_items (order_id, product_id, quantity, price, subtotal)
          VALUES (?, ?, ?, ?, ?)
        `).run(orderId, item.product_id, item.quantity, item.price, item.subtotal);

        // Deduct stock
        if (item.product) {
          const updatedStock = Math.max(0, (item.product.stock || 0) - item.quantity);
          this.db.prepare('UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(updatedStock, item.product_id);
        }
      }

      if (orderData.proof_image) {
        this.db.prepare(`
          INSERT INTO payments (order_id, payment_method, amount, proof, status)
          VALUES (?, ?, ?, ?, 'pending')
        `).run(orderId, orderData.payment_method, orderData.total, orderData.proof_image);
      }

      return orderId;
    });

    return insertTransaction();
  }

  findDetailedById(id) {
    const order = this.db.prepare(`
      SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `).get(id);

    if (!order) return null;

    const items = this.db.prepare(`
      SELECT oi.*, p.name as product_name, p.image as product_image, p.size_info
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(id);

    const payment = this.db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(id);

    return { ...order, items, payment };
  }

  findByUserId(userId) {
    const orders = this.db.prepare(`
      SELECT o.*,
      (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.id DESC
    `).all(userId);

    return orders.map(order => {
      const items = this.db.prepare(`
        SELECT oi.*, p.name as product_name, p.image as product_image, p.size_info
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `).all(order.id);
      return { ...order, items };
    });
  }

  findAllAdmin({ status, search }) {
    let query = `
      SELECT o.*, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
    `;
    let conditions = [];
    let params = [];

    if (status && status !== 'all') {
      conditions.push('o.order_status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('(o.order_number LIKE ? OR u.name LIKE ? OR u.email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY o.id DESC';

    const orders = this.db.prepare(query).all(...params);

    return orders.map(order => {
      const items = this.db.prepare(`
        SELECT oi.*, p.name as product_name
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `).all(order.id);
      return { ...order, items };
    });
  }

  completeOrder(id) {
    this.db.prepare(`
      UPDATE orders
      SET order_status = 'completed', payment_status = 'verified', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(id);

    return this.db.prepare(`
      UPDATE payments
      SET status = 'verified', paid_at = CURRENT_TIMESTAMP
      WHERE order_id = ?
    `).run(id);
  }

  cancelOrder(id, cancelledBy, reason) {
    this.db.prepare(`
      UPDATE orders
      SET order_status = 'cancelled', cancelled_by = ?, cancel_reason = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(cancelledBy, reason, id);
  }

  getOrderItems(orderId) {
    return this.db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
  }

  updatePaymentProof(id, proofImage, paymentMethod, grandTotal) {
    this.db.prepare(`
      UPDATE orders
      SET proof_image = ?, payment_status = 'pending', order_status = 'verifying', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(proofImage, id);

    const existingPayment = this.db.prepare('SELECT id FROM payments WHERE order_id = ?').get(id);
    if (existingPayment) {
      this.db.prepare('UPDATE payments SET proof = ?, status = "pending" WHERE order_id = ?').run(proofImage, id);
    } else {
      this.db.prepare(`
        INSERT INTO payments (order_id, payment_method, amount, proof, status)
        VALUES (?, ?, ?, ?, 'pending')
      `).run(id, paymentMethod, grandTotal, proofImage);
    }
  }

  updateStatus(id, { order_status, payment_status, cancelled_by, cancel_reason }) {
    this.db.prepare(`
      UPDATE orders
      SET order_status = ?, payment_status = ?, cancelled_by = ?, cancel_reason = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(order_status, payment_status, cancelled_by, cancel_reason, id);

    if (payment_status === 'verified') {
      this.db.prepare(`
        UPDATE payments
        SET status = 'verified', paid_at = CURRENT_TIMESTAMP
        WHERE order_id = ?
      `).run(id);
    }
  }

  verifyPayment(id, action, nextStatus = 'processing') {
    if (action === 'approve') {
      this.db.prepare(`
        UPDATE orders
        SET payment_status = 'verified', order_status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(nextStatus, id);

      this.db.prepare(`
        UPDATE payments
        SET status = 'verified', paid_at = CURRENT_TIMESTAMP
        WHERE order_id = ?
      `).run(id);
    } else {
      this.db.prepare(`
        UPDATE orders
        SET payment_status = 'rejected', order_status = 'waiting_payment', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(id);

      this.db.prepare(`
        UPDATE payments
        SET status = 'rejected'
        WHERE order_id = ?
      `).run(id);
    }
  }
}

module.exports = new OrderModel();
