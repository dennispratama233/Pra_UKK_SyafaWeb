const { db } = require('../db');

class BaseModel {
  constructor(tableName) {
    this.db = db;
    this.tableName = tableName;
  }

  findById(id) {
    return this.db.prepare(`SELECT * FROM ${this.tableName} WHERE id = ?`).get(id);
  }

  findAll(orderBy = 'id DESC') {
    return this.db.prepare(`SELECT * FROM ${this.tableName} ORDER BY ${orderBy}`).all();
  }

  deleteById(id) {
    return this.db.prepare(`DELETE FROM ${this.tableName} WHERE id = ?`).run(id);
  }
}

module.exports = BaseModel;
