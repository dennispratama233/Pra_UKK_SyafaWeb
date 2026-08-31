const promotionModel = require('../models/PromotionModel');

class PromotionService {
  async getAllPromotions() {
    const promotions = promotionModel.findActive();
    return { promotions };
  }

  async checkVoucher({ code, subtotal }) {
    if (!code) {
      throw { status: 400, message: 'Masukkan kode voucher.' };
    }

    const promo = promotionModel.findByCode(code);
    if (!promo) {
      throw { status: 404, message: 'Kode voucher tidak valid atau telah berakhir.' };
    }

    if (subtotal && subtotal < promo.minimum_purchase) {
      throw {
        status: 400,
        message: `Minimal pembelian Rp ${promo.minimum_purchase.toLocaleString('id-ID')} untuk menggunakan voucher ini.`
      };
    }

    let discountAmount = 0;
    if (promo.discount_type === 'percent') {
      discountAmount = (subtotal * promo.discount_value) / 100;
      if (promo.maximum_discount > 0 && discountAmount > promo.maximum_discount) {
        discountAmount = promo.maximum_discount;
      }
    } else {
      discountAmount = promo.discount_value;
    }

    return {
      message: `Voucher ${promo.code} berhasil diterapkan!`,
      promo,
      discountAmount
    };
  }

  async createPromotion(data) {
    if (!data.code || !data.name || !data.discount_value) {
      throw { status: 400, message: 'Kode, nama, dan nilai diskon wajib diisi.' };
    }

    const promo = promotionModel.create(data);
    return { message: 'Voucher promo berhasil dibuat!', promo };
  }

  async updatePromotion(id, data) {
    const promo = promotionModel.update(id, data);
    return { message: 'Voucher promo berhasil diperbarui!', promo };
  }

  async deletePromotion(id) {
    promotionModel.deleteById(id);
    return { message: 'Promo berhasil dihapus.' };
  }
}

module.exports = new PromotionService();
