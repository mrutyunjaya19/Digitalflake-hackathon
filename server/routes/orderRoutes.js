const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const orderValidation = [
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

const statusValidation = [
  body('status').isIn(['pending', 'completed', 'cancelled']).withMessage('Invalid status')
];

// Protected routes
router.post('/', authenticate, orderValidation, createOrder);
router.get('/', authenticate, getOrders);

// Admin only routes
router.put('/:id/status', authenticate, authorize('admin'), statusValidation, updateOrderStatus);

module.exports = router;