const promotionService = require('../services/PromotionService');

class PromotionController {
  async index(req, res) {
    try {
      const result = await promotionService.getAllPromotions();
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat promo.' });
    }
  }

  async check(req, res) {
    try {
      const result = await promotionService.checkVoucher(req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memeriksa voucher.' });
    }
  }

  async store(req, res) {
    try {
      const result = await promotionService.createPromotion(req.body);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal membuat voucher (kode mungkin sudah ada).' });
    }
  }

  async update(req, res) {
    try {
      const result = await promotionService.updatePromotion(req.params.id, req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memperbarui promo.' });
    }
  }

  async destroy(req, res) {
    try {
      const result = await promotionService.deletePromotion(req.params.id);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal menghapus promo.' });
    }
  }
}

module.exports = new PromotionController();
