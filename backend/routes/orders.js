const express = require('express');
const router = express.Router();
const orderController = require('../controllers/OrderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// POST /api/orders
router.post('/', authenticateToken, (req, res) => orderController.store(req, res));

// GET /api/orders/my-orders
router.get('/my-orders', authenticateToken, (req, res) => orderController.myOrders(req, res));

// PUT /api/orders/:id/complete
router.put('/:id/complete', authenticateToken, (req, res) => orderController.complete(req, res));

// PUT /api/orders/:id/cancel
router.put('/:id/cancel', authenticateToken, (req, res) => orderController.cancel(req, res));

// GET /api/orders/:id
router.get('/:id', authenticateToken, (req, res) => orderController.show(req, res));

// POST /api/orders/:id/payment-proof
router.post('/:id/payment-proof', authenticateToken, (req, res) => orderController.uploadPaymentProof(req, res));

// GET /api/orders (Admin)
router.get('/', authenticateToken, requireAdmin, (req, res) => orderController.adminIndex(req, res));

// PUT /api/orders/:id/status (Admin)
router.put('/:id/status', authenticateToken, requireAdmin, (req, res) => orderController.updateStatus(req, res));

// PUT /api/orders/:id/verify-payment (Admin)
router.put('/:id/verify-payment', authenticateToken, requireAdmin, (req, res) => orderController.verifyPayment(req, res));

module.exports = router;
