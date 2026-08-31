const BaseModel = require('./BaseModel');

class ReviewModel extends BaseModel {
  constructor() {
    super('reviews');
  }

  findByProductId(productId) {
    return this.db.prepare(`
      SELECT r.*, u.name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ?
      ORDER BY r.id DESC
    `).all(productId);
  }

  findAllDetailed() {
    return this.db.prepare(`
      SELECT r.*, u.name as user_name, u.email as user_email, p.name as product_name, p.image as product_image
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      JOIN products p ON r.product_id = p.id
      ORDER BY r.id DESC
    `).all();
  }

  create({ user_id, product_id, order_id, rating, comment, image }) {
    const result = this.db.prepare(`
      INSERT INTO reviews (user_id, product_id, order_id, rating, comment, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(user_id, product_id, order_id || null, parseInt(rating), comment || '', image || '');

    return this.db.prepare(`
      SELECT r.*, u.name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `).get(result.lastInsertRowid);
  }
}

module.exports = new ReviewModel();
