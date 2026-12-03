const express = require('express');
const {
  getDashboardStats,
  getCustomers,
  getCustomerDetails,
  toggleCustomerStatus,
  getAllOrders,
  updateOrderStatus,
  getAllQuotations,
  updateQuotationStatus,
  getReports,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getDashboardStats);
router.get('/reports', getReports);

router.get('/customers', getCustomers);
router.get('/customers/:id', getCustomerDetails);
router.patch('/customers/:id/toggle-status', toggleCustomerStatus);

router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

router.get('/quotations', getAllQuotations);
router.patch('/quotations/:id/status', updateQuotationStatus);

module.exports = router;
