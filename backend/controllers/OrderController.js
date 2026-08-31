const orderService = require('../services/OrderService');

class OrderController {
  async store(req, res) {
    try {
      const result = await orderService.createOrder(req.user, req.body);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in OrderController.store:', err);
      return res.status(500).json({ message: 'Gagal membuat pesanan: ' + (err.message || 'Server error') });
    }
  }

  async myOrders(req, res) {
    try {
      const result = await orderService.getMyOrders(req.user.id);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat daftar pesanan Anda.' });
    }
  }

  async complete(req, res) {
    try {
      const result = await orderService.completeOrder(req.params.id, req.user);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in OrderController.complete:', err);
      return res.status(500).json({ message: 'Gagal menyelesaikan pesanan.' });
    }
  }

  async cancel(req, res) {
    try {
      const result = await orderService.cancelOrder(req.params.id, req.user, req.body.reason);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in OrderController.cancel:', err);
      return res.status(500).json({ message: 'Gagal membatalkan pesanan.' });
    }
  }

  async show(req, res) {
    try {
      const result = await orderService.getOrderById(req.params.id, req.user);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memuat detail pesanan.' });
    }
  }

  async uploadPaymentProof(req, res) {
    try {
      const result = await orderService.uploadPaymentProof(req.params.id, req.user, req.body.proof_image);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in OrderController.uploadPaymentProof:', err);
      return res.status(500).json({ message: 'Gagal mengunggah bukti pembayaran.' });
    }
  }

  async adminIndex(req, res) {
    try {
      const result = await orderService.getAllAdminOrders(req.query);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat pesanan admin.' });
    }
  }

  async updateStatus(req, res) {
    try {
      const result = await orderService.updateOrderStatus(req.params.id, req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in OrderController.updateStatus:', err);
      return res.status(500).json({ message: 'Gagal memperbarui status pesanan.' });
    }
  }

  async verifyPayment(req, res) {
    try {
      const result = await orderService.verifyPayment(req.params.id, req.body.action, req.body.next_status);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memverifikasi pembayaran.' });
    }
  }
}

module.exports = new OrderController();
