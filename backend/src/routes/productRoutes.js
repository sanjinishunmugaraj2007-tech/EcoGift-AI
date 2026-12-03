const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
} = require('../controllers/productController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const uploadImage = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, getProducts);
router.get('/:id', optionalAuth, getProductById);
router.post('/', protect, authorize('admin'), uploadImage.single('image'), createProduct);
router.put('/:id', protect, authorize('admin'), uploadImage.single('image'), updateProduct);
router.patch('/:id/stock', protect, authorize('admin'), updateProductStock);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
