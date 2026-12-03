const express = require('express');
const {
  createQuotation,
  getMyQuotations,
  getQuotationById,
  downloadQuotationPdf,
} = require('../controllers/quotationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/', authorize('user'), createQuotation);
router.get('/', authorize('user'), getMyQuotations);
router.get('/:id', getQuotationById);
router.get('/:id/pdf', downloadQuotationPdf);

module.exports = router;
