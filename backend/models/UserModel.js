const BaseModel = require('./BaseModel');

class UserModel extends BaseModel {
  constructor() {
    super('users');
  }

  findByEmail(email) {
    return this.db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  }

  findSafeById(id) {
    return this.db.prepare('SELECT id, name, email, phone, address, role, status, created_at FROM users WHERE id = ?').get(id);
  }

  findAllWithOrderCount() {
    return this.db.prepare(`
      SELECT id, name, email, phone, address, role, status, created_at,
      (SELECT COUNT(*) FROM orders WHERE user_id = users.id) as order_count
      FROM users
      ORDER BY id DESC
    `).all();
  }

  create({ name, email, password, phone, address, role = 'customer', status = 'active' }) {
    const result = this.db.prepare(`
      INSERT INTO users (name, email, password, phone, address, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, password, phone || '', address || '', role, status);

    return this.findSafeById(result.lastInsertRowid);
  }

  updateProfile(id, { name, phone, address }) {
    this.db.prepare(`
      UPDATE users
      SET name = ?, phone = ?, address = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, phone || '', address || '', id);

    return this.findSafeById(id);
  }

  updatePassword(id, hashedPassword) {
    return this.db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(hashedPassword, id);
  }

  updateStatus(id, status) {
    return this.db.prepare('UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, id);
  }

  findFirstCustomer() {
    return this.db.prepare('SELECT id FROM users WHERE role = "customer" LIMIT 1').get();
  }
}

module.exports = new UserModel();
