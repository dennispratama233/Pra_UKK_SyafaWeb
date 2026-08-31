const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'syafa_salad.sqlite');

let sqlDb = null;
let inTransaction = false;

function saveDB() {
  if (sqlDb && !inTransaction) {
    const data = sqlDb.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

const db = {
  exec(sql) {
    sqlDb.exec(sql);
    saveDB();
  },
  prepare(sql) {
    return {
      run(...params) {
        const args = (params.length === 1 && Array.isArray(params[0])) ? params[0] : params;
        sqlDb.run(sql, args);
        
        let lastInsertRowid = 0;
        try {
          const res = sqlDb.exec("SELECT last_insert_rowid() as id");
          if (res && res[0] && res[0].values[0]) {
            lastInsertRowid = res[0].values[0][0];
          }
        } catch (e) {}

        let changes = 0;
        try {
          const res = sqlDb.exec("SELECT changes() as cnt");
          if (res && res[0] && res[0].values[0]) {
            changes = res[0].values[0][0];
          }
        } catch (e) {}

        saveDB();
        return { lastInsertRowid, changes };
      },
      get(...params) {
        const args = (params.length === 1 && Array.isArray(params[0])) ? params[0] : params;
        try {
          const stmt = sqlDb.prepare(sql);
          stmt.bind(args);
          let result = null;
          if (stmt.step()) {
            result = stmt.getAsObject();
          }
          stmt.free();
          return result;
        } catch (e) {
          console.error("SQL Get error:", e, sql, params);
          return null;
        }
      },
      all(...params) {
        const args = (params.length === 1 && Array.isArray(params[0])) ? params[0] : params;
        try {
          const stmt = sqlDb.prepare(sql);
          stmt.bind(args);
          const results = [];
          while (stmt.step()) {
            results.push(stmt.getAsObject());
          }
          stmt.free();
          return results;
        } catch (e) {
          console.error("SQL All error:", e, sql, params);
          return [];
        }
      }
    };
  },
  transaction(fn) {
    return (...args) => {
      try {
        inTransaction = true;
        sqlDb.exec("BEGIN TRANSACTION;");
        const res = fn(...args);
        sqlDb.exec("COMMIT;");
        inTransaction = false;
        saveDB();
        return res;
      } catch (err) {
        inTransaction = false;
        try { sqlDb.exec("ROLLBACK;"); } catch (e) {}
        throw err;
      }
    };
  }
};

async function initDatabase() {
  console.log('Initializing WebAssembly SQLite database...');
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const filebuffer = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(filebuffer);
    console.log('Loaded existing database file.');
  } else {
    sqlDb = new SQL.Database();
    console.log('Created new SQLite database in memory.');
  }

  // Create tables if not exists
  createTables();
  seedData();
}

function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      role TEXT CHECK(role IN ('admin', 'customer')) DEFAULT 'customer',
      status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      composition TEXT,
      price REAL NOT NULL,
      discount_price REAL DEFAULT 0,
      stock INTEGER DEFAULT 0,
      size_info TEXT DEFAULT 'Regular (350ml / 300g)',
      image TEXT,
      status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS promotions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      discount_type TEXT CHECK(discount_type IN ('percent', 'fixed')) DEFAULT 'percent',
      discount_value REAL NOT NULL,
      minimum_purchase REAL DEFAULT 0,
      maximum_discount REAL DEFAULT 0,
      start_date TEXT,
      end_date TEXT,
      status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_number TEXT UNIQUE NOT NULL,
      total REAL NOT NULL,
      shipping_cost REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      payment_method TEXT NOT NULL,
      shipping_method TEXT NOT NULL,
      payment_status TEXT CHECK(payment_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
      order_status TEXT CHECK(order_status IN ('pending', 'waiting_payment', 'verifying', 'processing', 'ready_for_shipment', 'shipped', 'completed', 'cancelled')) DEFAULT 'waiting_payment',
      address TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      recipient_phone TEXT NOT NULL,
      notes TEXT,
      proof_image TEXT,
      cancelled_by TEXT,
      cancel_reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      amount REAL NOT NULL,
      proof TEXT,
      status TEXT CHECK(status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
      paid_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      order_id INTEGER,
      rating INTEGER CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE SET NULL
    );
  `);

  // Migration: Ensure cancelled_by and cancel_reason exist in orders table
  try {
    db.exec(`ALTER TABLE orders ADD COLUMN cancelled_by TEXT;`);
  } catch (e) {}
  try {
    db.exec(`ALTER TABLE orders ADD COLUMN cancel_reason TEXT;`);
  } catch (e) {}
  try {
    db.exec(`ALTER TABLE products ADD COLUMN promo_ends_at TEXT;`);
  } catch (e) {}
}

function seedData() {
  const userCountObj = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCountObj && userCountObj.count > 0) {
    console.log('Database already populated with demo data.');
    return;
  }

  console.log('Seeding initial demo data for SYAFA SALAD & JUICE (Sukorejo, Gunung Pati, Semarang)...');

  // 1. Users
  const adminPassword = bcrypt.hashSync('Admin123!', 10);
  const userPassword = bcrypt.hashSync('User123!', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password, phone, address, role, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const adminId = insertUser.run(
    'Admin Syafa Salad',
    'admin@syafasalad.com',
    adminPassword,
    '087764928528',
    'Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kelurahan Sukorejo, Kecamatan Gunung Pati, Kota Semarang, Jawa Tengah',
    'admin',
    'active'
  ).lastInsertRowid;

  const customerId = insertUser.run(
    'Budi Santoso',
    'user@syafasalad.com',
    userPassword,
    '087764928528',
    'Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kelurahan Sukorejo, Kecamatan Gunung Pati, Kota Semarang, Jawa Tengah',
    'customer',
    'active'
  ).lastInsertRowid;

  const customer2Id = insertUser.run(
    'Siti Rahma',
    'siti@gmail.com',
    userPassword,
    '087764928528',
    'Jl. Sukorejo No. 8, Kecamatan Gunung Pati, Kota Semarang',
    'customer',
    'active'
  ).lastInsertRowid;

  // 2. Categories
  const insertCat = db.prepare('INSERT INTO categories (name, description, image) VALUES (?, ?, ?)');
  const catJus = insertCat.run('Jus Buah Segar', 'dari buah murni tanpa pengawet', 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80').lastInsertRowid;
  const catSalad = insertCat.run('Salad Buah', 'potongan buah segar dan berkualitas', '/salad_buah_syafa.jpg').lastInsertRowid;
  const catPaket = insertCat.run('Paket Hemat', 'kombinasi jus dan salad', '/paket_hemat_syafa.jpg').lastInsertRowid;
  const catPromo = insertCat.run('Promo Spesial', 'Menu pilihan dengan diskon menarik hari ini', '/promo_spesial_syafa.jpg').lastInsertRowid;

  const promo24h = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  // 3. Products
  const insertProduct = db.prepare(`
    INSERT INTO products (category_id, name, description, composition, price, discount_price, stock, size_info, image, status, promo_ends_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Juices
  const p1 = insertProduct.run(
    catJus,
    'Jus Alpukat',
    'Jus alpukat mentega segar murni pilihan khas Syafa Salad & Juice dalam botol higienis.',
    'Alpukat Mentega Segar Murni 350ml',
    9000, 0, 45, 'Botol 350 ml',
    '/jus_alpukat_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  const p2 = insertProduct.run(
    catJus,
    'Jus Jeruk',
    'Sari buah jeruk murni segar pilihan khas Syafa Salad & Juice dalam botol higienis.',
    'Sari Buah Jeruk Segar Murni 350ml',
    8000, 0, 50, 'Botol 350 ml',
    '/jus_jeruk_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  const p3 = insertProduct.run(
    catJus,
    'Jus Mangga',
    'Dibuat dari buah mangga harum manis murni pilihan khas Syafa Salad & Juice dalam botol higienis.',
    'Buah Mangga Segar Murni 350ml',
    9000, 0, 30, 'Botol 350 ml',
    '/jus_mangga_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  const p4 = insertProduct.run(
    catJus,
    'Jus Melon',
    'Jus buah melon hijau segar murni khas Syafa Salad & Juice dalam botol higienis.',
    'Buah Melon Hijau Segar Murni 350ml',
    8000, 0, 35, 'Botol 350 ml',
    '/jus_melon_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  const p5 = insertProduct.run(
    catJus,
    'Jus Jambu',
    'Jus jambu biji merah segar murni khas Syafa Salad & Juice dalam botol higienis.',
    'Jambu Biji Merah Segar Murni 350ml',
    8000, 0, 25, 'Botol 350 ml',
    '/jus_jambu_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  const p6 = insertProduct.run(
    catJus,
    'Jus Naga',
    'Jus buah naga merah murni segar pilihan khas Syafa Salad & Juice dalam botol higienis.',
    'Buah Naga Merah Segar Murni 350ml',
    9000, 0, 40, 'Botol 350 ml',
    '/jus_naga_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  // Single Salad Buah Item
  const p7 = insertProduct.run(
    catSalad,
    'Salad Buah',
    'Salad buah potong segar Syafa Salad & Juice dalam kemasan kotak higienis. Paduan buah naga merah, melon hijau, alpukat mentega, apel, dan buah-buahan pilihan segar khas Sukorejo, Gunung Pati, Semarang.',
    'Buah Naga Merah, Melon Hijau, Alpukat Mentega, Apel Fuji, Buah-buahan Segar Pilihan',
    20000, 18000, 50, 'Kemasan Box M (300g)',
    '/salad_buah_syafa.jpg',
    'active',
    promo24h
  ).lastInsertRowid;

  // Paket Hemat Sehat
  const p8 = insertProduct.run(
    catPaket,
    'Paket Hemat Sehat',
    'Paket hemat combo 1x Salad Buah Box Segar (300g) + 1x Botol Jus Buah Bebas Pilih (350ml: Alpukat, Jeruk, Mangga, Melon, Jambu, atau Naga).',
    '1x Salad Buah Box (300g) + 1x Botol Jus Buah Pilihan Bebas (350ml)',
    26000, 23000, 40, 'Combo 1 Salad Box + 1 Botol Jus (Bebas Pilih)',
    '/paket_hemat_syafa.jpg',
    'active',
    null
  ).lastInsertRowid;

  // 3 Paket Jus
  const p9 = insertProduct.run(
    catPaket,
    '3 Paket Jus',
    'Paket hemat 3 botol jus buah murni segar (350ml) bebas pilih 3 varian rasa favorit (Alpukat, Jeruk, Mangga, Melon, Jambu, atau Naga).',
    '3 Botol Jus Buah Murni Segar 350ml (Bebas Pilih 3 Varian Rasa)',
    24000, 21000, 45, 'Combo 3 Botol Jus (3x 350ml)',
    '/tiga_paket_jus.jpg',
    'active',
    null
  ).lastInsertRowid;

  // Paket Hemat Sehat 2
  const p10 = insertProduct.run(
    catPaket,
    'Paket Hemat Sehat 2',
    'Paket hemat combo 1x Salad Buah Box Segar (300g) + 2x Botol Jus Buah Bebas Pilih (350ml: Alpukat, Jeruk, Mangga, Melon, Jambu, atau Naga).',
    '1x Salad Buah Box (300g) + 2x Botol Jus Buah Pilihan Bebas (350ml)',
    34000, 30000, 40, 'Combo 1 Salad Box + 2 Botol Jus (Bebas Pilih)',
    '/paket_hemat_sehat_2.jpg',
    'active',
    null
  ).lastInsertRowid;

  // 4. Promotions
  const insertPromo = db.prepare(`
    INSERT INTO promotions (code, name, discount_type, discount_value, minimum_purchase, maximum_discount, start_date, end_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertPromo.run('SYAFA10', 'Diskon Hemat UKK 10%', 'percent', 10, 20000, 15000, '2026-01-01', '2026-12-31', 'active');
  insertPromo.run('SEHAT20', 'Potongan Rp 5.000', 'fixed', 5000, 30000, 5000, '2026-01-01', '2026-12-31', 'active');

  // 5. Orders
  const insertOrder = db.prepare(`
    INSERT INTO orders (user_id, order_number, total, shipping_cost, discount, payment_method, shipping_method, payment_status, order_status, address, recipient_name, recipient_phone, notes, proof_image, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, quantity, price, subtotal)
    VALUES (?, ?, ?, ?, ?)
  `);

  const o1 = insertOrder.run(
    customerId,
    'ORD-20260815-001',
    40000,
    7000,
    5000,
    'Transfer Bank',
    'Kurir Lokal Semarang',
    'verified',
    'completed',
    'Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kel. Sukorejo, Kec. Gunung Pati, Kota Semarang',
    'Budi Santoso',
    '087764928528',
    'Varian Jus: Jus Alpukat',
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80',
    '2026-08-14 10:30:00'
  ).lastInsertRowid;

  insertItem.run(o1, p1, 1, 15000, 15000);
  insertItem.run(o1, p7, 1, 18000, 18000);

  const o2 = insertOrder.run(
    customerId,
    'ORD-20260815-002',
    35000,
    5000,
    0,
    'E-Wallet QRIS',
    'Ambil Di Tempat',
    'verified',
    'processing',
    'Ambil di Outlet Syafa Salad Sukorejo, Gunung Pati, Semarang',
    'Budi Santoso',
    '087764928528',
    'Pilihan Jus: Jus Naga',
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80',
    '2026-08-15 09:15:00'
  ).lastInsertRowid;

  insertItem.run(o2, p8, 1, 30000, 30000);

  // 6. Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (user_id, product_id, order_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertReview.run(customerId, p1, o1, 5, 'Jus alpukatnya mantap banget!');
  insertReview.run(customerId, p8, o2, 5, 'Paket hemat sehat bisa pilih jus naga, salad buahnya juga segar banget!');

  console.log('Database re-seeded for Syafa Salad Sukorejo Gunung Pati Semarang.');
}

module.exports = {
  db,
  initDatabase
};
