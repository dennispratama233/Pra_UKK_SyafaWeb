const reviewService = require('../services/ReviewService');

class ReviewController {
  async getByProduct(req, res) {
    try {
      const result = await reviewService.getReviewsByProduct(req.params.productId);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat ulasan produk.' });
    }
  }

  async store(req, res) {
    try {
      const result = await reviewService.createReview(req.user, req.body);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in ReviewController.store:', err);
      return res.status(500).json({ message: 'Gagal mengirim ulasan.' });
    }
  }

  async adminIndex(req, res) {
    try {
      const result = await reviewService.getAllReviewsAdmin();
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat daftar ulasan.' });
    }
  }

  async destroy(req, res) {
    try {
      const result = await reviewService.deleteReview(req.params.id);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal menghapus ulasan.' });
    }
  }
}

module.exports = new ReviewController();
