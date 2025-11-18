const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Cart Routes (Protected)
router.get('/cart', authMiddleware, orderController.getCart);
router.post('/cart/add', authMiddleware, orderController.addToCart);
router.put('/cart/update', authMiddleware, orderController.updateCartItem);
router.delete('/cart/:productId', authMiddleware, orderController.removeFromCart);
router.delete('/cart', authMiddleware, orderController.clearCart);

// Order Routes (Protected)
router.post('/checkout', authMiddleware, orderController.checkout);
router.get('/my-orders', authMiddleware, orderController.getUserOrders);
router.get('/:id', authMiddleware, orderController.getOrder);

// Admin Only Routes
router.get('/', authMiddleware, roleMiddleware(['admin']), orderController.getAllOrders);
router.put('/:id/status', authMiddleware, roleMiddleware(['admin']), orderController.updateOrderStatus);

module.exports = router;
