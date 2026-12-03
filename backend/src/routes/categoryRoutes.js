const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const uploadImage = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, getCategories);
router.post('/', protect, authorize('admin'), uploadImage.single('image'), createCategory);
router.put('/:id', protect, authorize('admin'), uploadImage.single('image'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
