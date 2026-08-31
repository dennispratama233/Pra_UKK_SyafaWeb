const BaseModel = require('./BaseModel');

class ProductModel extends BaseModel {
  constructor() {
    super('products');
  }

  findAllFiltered({ search, category_id, sort, status }) {
    let query = `
      SELECT p.*, c.name as category_name,
      COALESCE(AVG(r.rating), 5.0) as rating,
      COUNT(r.id) as review_count,
      COALESCE(SUM(oi.quantity), 0) as total_sold
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      LEFT JOIN order_items oi ON p.id = oi.product_id
    `;

    let conditions = [];
    let params = [];

    if (status) {
      conditions.push('p.status = ?');
      params.push(status);
    }

    if (category_id) {
      conditions.push('p.category_id = ?');
      params.push(category_id);
    }

    if (search) {
      conditions.push('(p.name LIKE ? OR p.description LIKE ? OR p.composition LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY p.id ';

    if (sort === 'price_asc') {
      query += ' ORDER BY CASE WHEN p.discount_price > 0 THEN p.discount_price ELSE p.price END ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY CASE WHEN p.discount_price > 0 THEN p.discount_price ELSE p.price END DESC';
    } else if (sort === 'rating_desc') {
      query += ' ORDER BY rating DESC';
    } else if (sort === 'best_seller') {
      query += ' ORDER BY total_sold DESC';
    } else {
      query += ' ORDER BY p.id DESC';
    }

    return this.db.prepare(query).all(...params);
  }

  findDetailedById(id) {
    return this.db.prepare(`
      SELECT p.*, c.name as category_name,
      COALESCE(AVG(r.rating), 5.0) as rating,
      COUNT(r.id) as review_count,
      COALESCE(SUM(oi.quantity), 0) as total_sold
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      LEFT JOIN order_items oi ON p.id = oi.product_id
      WHERE p.id = ?
      GROUP BY p.id
    `).get(id);
  }

  create({ category_id, name, description, composition, price, discount_price, stock, size_info, image, status, promo_ends_at }) {
    const result = this.db.prepare(`
      INSERT INTO products (category_id, name, description, composition, price, discount_price, stock, size_info, image, status, promo_ends_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      category_id,
      name,
      description || '',
      composition || '',
      parseFloat(price),
      parseFloat(discount_price || 0),
      parseInt(stock || 0),
      size_info || 'Regular (350ml / 300g)',
      image || 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80',
      status || 'active',
      promo_ends_at || null
    );

    return this.findById(result.lastInsertRowid);
  }

  update(id, { category_id, name, description, composition, price, discount_price, stock, size_info, image, status, promo_ends_at }) {
    this.db.prepare(`
      UPDATE products
      SET category_id = ?, name = ?, description = ?, composition = ?, price = ?, discount_price = ?, stock = ?, size_info = ?, image = ?, status = ?, promo_ends_at = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      category_id,
      name,
      description,
      composition,
      parseFloat(price),
      parseFloat(discount_price || 0),
      parseInt(stock || 0),
      size_info,
      image,
      status,
      promo_ends_at || null,
      id
    );

    return this.findById(id);
  }

  updateStock(id, newStock) {
    return this.db.prepare('UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(Math.max(0, newStock), id);
  }

  incrementStock(id, quantity) {
    return this.db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(quantity, id);
  }
}

module.exports = new ProductModel();
