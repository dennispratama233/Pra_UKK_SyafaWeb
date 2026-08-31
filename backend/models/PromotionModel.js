const BaseModel = require('./BaseModel');

class PromotionModel extends BaseModel {
  constructor() {
    super('promotions');
  }

  findActive() {
    return this.db.prepare("SELECT * FROM promotions WHERE status = 'active' ORDER BY id DESC").all();
  }

  findByCode(code) {
    return this.db.prepare('SELECT * FROM promotions WHERE UPPER(code) = UPPER(?) AND status = "active"').get(code);
  }

  create({ code, name, discount_type, discount_value, minimum_purchase, maximum_discount, start_date, end_date, status }) {
    const result = this.db.prepare(`
      INSERT INTO promotions (code, name, discount_type, discount_value, minimum_purchase, maximum_discount, start_date, end_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      code.toUpperCase(),
      name,
      discount_type || 'percent',
      parseFloat(discount_value),
      parseFloat(minimum_purchase || 0),
      parseFloat(maximum_discount || 0),
      start_date || null,
      end_date || null,
      status || 'active'
    );

    return this.findById(result.lastInsertRowid);
  }

  update(id, { code, name, discount_type, discount_value, minimum_purchase, maximum_discount, start_date, end_date, status }) {
    this.db.prepare(`
      UPDATE promotions
      SET code = ?, name = ?, discount_type = ?, discount_value = ?, minimum_purchase = ?, maximum_discount = ?, start_date = ?, end_date = ?, status = ?
      WHERE id = ?
    `).run(
      code.toUpperCase(),
      name,
      discount_type,
      parseFloat(discount_value),
      parseFloat(minimum_purchase || 0),
      parseFloat(maximum_discount || 0),
      start_date,
      end_date,
      status,
      id
    );

    return this.findById(id);
  }
}

module.exports = new PromotionModel();
