const categoryService = require('../services/CategoryService');

class CategoryController {
  async index(req, res) {
    try {
      const result = await categoryService.getAllCategories();
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat kategori.' });
    }
  }

  async store(req, res) {
    try {
      const result = await categoryService.createCategory(req.body);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal menambahkan kategori.' });
    }
  }

  async update(req, res) {
    try {
      const result = await categoryService.updateCategory(req.params.id, req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memperbarui kategori.' });
    }
  }

  async destroy(req, res) {
    try {
      const result = await categoryService.deleteCategory(req.params.id);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal menghapus kategori.' });
    }
  }
}

module.exports = new CategoryController();
