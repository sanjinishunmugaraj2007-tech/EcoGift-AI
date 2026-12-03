const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const { isValidObjectId } = require('../utils/validators');
const { uploadBuffer } = require('../services/uploadService');

const getCategories = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin' && req.query.includeInactive === 'true';
    const filter = isAdmin ? {} : { isActive: true };

    const categories = await Category.find(filter).sort({ name: 1 }).lean();

    const productCounts = await Product.aggregate([
      ...(isAdmin ? [] : [{ $match: { isActive: true } }]),
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(productCounts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    res.json({
      success: true,
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const name = cleanString(req.body.name, 100);
    const description = cleanString(req.body.description, 400);
    let image = cleanString(req.body.image, 500);
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : true;

    if (!name) {
      return next(new AppError('Category name is required.', 400));
    }

    if (req.file) {
      image = await uploadBuffer(req.file, 'ecogift-categories');
    }

    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (existing) {
      return next(new AppError('A category with this name already exists.', 409));
    }

    const category = await Category.create({ name, description, image, isActive });

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: category,
    });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid category ID.', 400));
    }

    const category = await Category.findById(id);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    if (req.body.name !== undefined) {
      const name = cleanString(req.body.name, 100);
      if (!name) return next(new AppError('Category name cannot be empty.', 400));
      category.name = name;
    }
    if (req.body.description !== undefined) {
      category.description = cleanString(req.body.description, 400);
    }
    if (req.body.isActive !== undefined) {
      category.isActive = req.body.isActive === 'true' || req.body.isActive === true;
    }
    if (req.file) {
      category.image = await uploadBuffer(req.file, 'ecogift-categories');
    } else if (req.body.image !== undefined) {
      category.image = cleanString(req.body.image, 500);
    }

    await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully.',
      data: category,
    });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid category ID.', 400));
    }

    const assignedProducts = await Product.countDocuments({ category: id });
    if (assignedProducts > 0) {
      return next(
        new AppError(
          `Cannot delete this category because ${assignedProducts} product(s) are assigned to it.`,
          400
        )
      );
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return next(new AppError('Category not found.', 404));
    }

    res.json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
