const categoryModel = require('../models/CategoryModel');

class CategoryService {
  async getAllCategories() {
    const categories = categoryModel.findAllWithCount();
    return { categories };
  }

  async createCategory(data) {
    if (!data.name) {
      throw { status: 400, message: 'Nama kategori wajib diisi.' };
    }

    const category = categoryModel.create(data);
    return { message: 'Kategori berhasil ditambahkan!', category };
  }

  async updateCategory(id, data) {
    const category = categoryModel.update(id, data);
    return { message: 'Kategori berhasil diperbarui!', category };
  }

  async deleteCategory(id) {
    categoryModel.deleteById(id);
    return { message: 'Kategori berhasil dihapus.' };
  }
}

module.exports = new CategoryService();
