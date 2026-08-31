const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/reports/dashboard (Admin main stats & charts)
router.get('/dashboard', authenticateToken, requireAdmin, (req, res) => {
  const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "customer"').get().count;
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;

  const totalRevenueResult = db.prepare(`
    SELECT COALESCE(SUM(total), 0) as revenue
    FROM orders
    WHERE payment_status = 'verified' OR order_status = 'completed'
  `).get();
  const totalRevenue = totalRevenueResult ? totalRevenueResult.revenue : 0;

  const pendingOrders = db.prepare('SELECT COUNT(*) as count FROM orders WHERE order_status IN ("pending", "waiting_payment", "verifying")').get().count;

  // Generate last 7 days array to guarantee every day is displayed on the chart
  const salesChart = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
    const labelStr = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); // e.g. "15 Agu"

    const salesRow = db.prepare(`
      SELECT COALESCE(SUM(total), 0) as total_sales, COUNT(id) as order_count
      FROM orders
      WHERE order_status != 'cancelled' AND DATE(created_at) = ?
    `).get(dateStr);

    const amount = salesRow ? salesRow.total_sales : 0;
    const count = salesRow ? salesRow.order_count : 0;

    salesChart.push({
      date: labelStr,
      full_date: dateStr,
      total: amount,
      total_sales: amount,
      order_count: count
    });
  }

  // Top Selling Products
  const topProducts = db.prepare(`
    SELECT p.name, p.image, p.price,
    COALESCE(SUM(oi.quantity), 0) as total_sold,
    COALESCE(SUM(oi.subtotal), 0) as total_revenue
    FROM products p
    JOIN order_items oi ON p.id = oi.product_id
    JOIN orders o ON oi.order_id = o.id
    WHERE o.order_status != 'cancelled'
    GROUP BY p.id
    ORDER BY total_sold DESC
    LIMIT 5
  `).all();

  // Recent Orders
  const recentOrders = db.prepare(`
    SELECT o.id, o.order_number, o.total, o.order_status, o.payment_status, o.created_at,
    u.name as customer_name
    FROM orders o
    JOIN users u ON o.user_id = u.id
    ORDER BY o.id DESC
    LIMIT 5
  `).all();

  res.json({
    stats: {
      totalProducts,
      totalUsers,
      totalOrders,
      totalRevenue,
      pendingOrders
    },
    dailySales: salesChart,
    salesChart: salesChart,
    topProducts,
    recentOrders
  });
});

// GET /api/reports/sales (Admin filtered date range sales report)
router.get('/sales', authenticateToken, requireAdmin, (req, res) => {
  const { period, start_date, end_date } = req.query;

  let query = `
    SELECT o.id, o.order_number, o.created_at, o.total, o.shipping_cost, o.discount,
    o.payment_method, o.order_status, o.payment_status,
    u.name as customer_name, u.email as customer_email,
    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as total_items
    FROM orders o
    JOIN users u ON o.user_id = u.id
  `;

  let conditions = [];
  let params = [];

  const today = new Date().toISOString().split('T')[0];

  if (period === 'today') {
    conditions.push('DATE(o.created_at) = ?');
    params.push(today);
  } else if (period === 'week') {
    conditions.push('o.created_at >= DATE("now", "-7 days")');
  } else if (period === 'month') {
    conditions.push('o.created_at >= DATE("now", "-30 days")');
  } else if (start_date && end_date) {
    conditions.push('DATE(o.created_at) BETWEEN ? AND ?');
    params.push(start_date, end_date);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY o.id DESC';

  const orders = db.prepare(query).all(...params);

  // Summary Metrics
  let grandTotalSales = 0;
  let verifiedRevenue = 0;
  let totalItemsSold = 0;

  orders.forEach(o => {
    grandTotalSales += o.total;
    if (o.payment_status === 'verified' || o.order_status === 'completed') {
      verifiedRevenue += o.total;
    }
    totalItemsSold += o.total_items;
  });

  res.json({
    report: {
      period: period || 'custom',
      totalOrders: orders.length,
      grandTotalSales,
      verifiedRevenue,
      totalItemsSold,
      orders
    }
  });
});

module.exports = router;
