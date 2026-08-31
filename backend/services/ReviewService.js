const reviewModel = require('../models/ReviewModel');

class ReviewService {
  async getReviewsByProduct(productId) {
    const reviews = reviewModel.findByProductId(productId);
    return { reviews };
  }

  async createReview(userPayload, payload) {
    const { product_id, order_id, rating, comment, image } = payload;
    if (!product_id || !rating) {
      throw { status: 400, message: 'Produk dan nilai rating (1-5) wajib diisi.' };
    }

    const review = reviewModel.create({
      user_id: userPayload.id,
      product_id,
      order_id,
      rating,
      comment,
      image
    });

    return { message: 'Ulasan Anda berhasil dikirim! Terima kasih.', review };
  }

  async getAllReviewsAdmin() {
    const reviews = reviewModel.findAllDetailed();
    return { reviews };
  }

  async deleteReview(id) {
    reviewModel.deleteById(id);
    return { message: 'Ulasan berhasil dihapus.' };
  }
}

module.exports = new ReviewService();
