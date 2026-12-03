const express = require('express');
const {
  createRecommendation,
  getMyRecommendations,
} = require('../controllers/recommendationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('user'));
router.post('/', createRecommendation);
router.get('/', getMyRecommendations);

module.exports = router;
