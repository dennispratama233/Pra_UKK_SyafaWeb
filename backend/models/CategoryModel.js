const BaseModel = require('./BaseModel');

class CategoryModel extends BaseModel {
  constructor() {
    super('categories');
  }

  findAllWithCount() {
    return this.db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
    `).all();
  }

  create({ name, description, image }) {
    const result = this.db.prepare(`
      INSERT INTO categories (name, description, image)
      VALUES (?, ?, ?)
    `).run(name, description || '', image || '');

    return this.findById(result.lastInsertRowid);
  }

  update(id, { name, description, image }) {
    this.db.prepare(`
      UPDATE categories
      SET name = ?, description = ?, image = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, description, image, id);

    return this.findById(id);
  }
}

module.exports = new CategoryModel();
