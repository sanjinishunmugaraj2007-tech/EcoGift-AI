const express = require('express');
const {
  getMyHampers,
  previewPricing,
  uploadLogo,
  saveHamper,
  deleteHamper,
} = require('../controllers/hamperController');
const { protect, authorize } = require('../middleware/auth');
const uploadImage = require('../middleware/upload');

const router = express.Router();

router.use(protect, authorize('user'));
router.get('/', getMyHampers);
router.post('/preview-pricing', previewPricing);
router.post('/upload-logo', uploadImage.single('logo'), uploadLogo);
router.post('/', saveHamper);
router.delete('/:id', deleteHamper);

module.exports = router;
