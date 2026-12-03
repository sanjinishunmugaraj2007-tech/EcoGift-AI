const express = require('express');
const {
  getDashboardOverview,
  updateProfile,
  trackProductView,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('user'));
router.get('/overview', getDashboardOverview);
router.put('/profile', updateProfile);
router.post('/recently-viewed/:productId', trackProductView);

module.exports = router;
