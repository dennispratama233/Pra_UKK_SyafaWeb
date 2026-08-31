const productModel = require('../models/ProductModel');
const reviewModel = require('../models/ReviewModel');

class ProductService {
  async getAllProducts(filters) {
    const products = productModel.findAllFiltered(filters);
    return { products };
  }

  async getProductById(id) {
    const product = productModel.findDetailedById(id);
    if (!product) {
      throw { status: 404, message: 'Produk tidak ditemukan.' };
    }

    const reviews = reviewModel.findByProductId(id);
    return { product, reviews };
  }

  async createProduct(data) {
    if (!data.name || !data.price || !data.category_id) {
      throw { status: 400, message: 'Nama, kategori, dan harga wajib diisi.' };
    }

    const product = productModel.create(data);
    return { message: 'Produk berhasil ditambahkan!', product };
  }

  async updateProduct(id, data) {
    const product = productModel.update(id, data);
    return { message: 'Produk berhasil diperbarui!', product };
  }

  async deleteProduct(id) {
    productModel.deleteById(id);
    return { message: 'Produk berhasil dihapus.' };
  }
}

module.exports = new ProductService();
