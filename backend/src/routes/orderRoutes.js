const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/', authorize('user'), createOrder);
router.get('/', authorize('user'), getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', authorize('user'), cancelMyOrder);

module.exports = router;
