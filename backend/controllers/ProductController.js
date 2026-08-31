const productService = require('../services/ProductService');

class ProductController {
  async index(req, res) {
    try {
      const result = await productService.getAllProducts(req.query);
      return res.json(result);
    } catch (err) {
      console.error('Error in ProductController.index:', err);
      return res.status(500).json({ message: 'Gagal memuat produk.' });
    }
  }

  async show(req, res) {
    try {
      const result = await productService.getProductById(req.params.id);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memuat detail produk.' });
    }
  }

  async store(req, res) {
    try {
      const result = await productService.createProduct(req.body);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in ProductController.store:', err);
      return res.status(500).json({ message: 'Gagal menambahkan produk.' });
    }
  }

  async update(req, res) {
    try {
      const result = await productService.updateProduct(req.params.id, req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memperbarui produk.' });
    }
  }

  async destroy(req, res) {
    try {
      const result = await productService.deleteProduct(req.params.id);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal menghapus produk.' });
    }
  }
}

module.exports = new ProductController();
