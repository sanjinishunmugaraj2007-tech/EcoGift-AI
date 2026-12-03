const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Quotation = require('../models/Quotation');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const {
  isValidObjectId,
  toPositiveInt,
  toNonNegativeNumber,
} = require('../utils/validators');
const { uploadBuffer } = require('../services/uploadService');

const parseBoolean = (val, fallback = true) => {
  if (typeof val === 'boolean') return val;
  if (val === 'true') return true;
  if (val === 'false') return false;
  return fallback;
};

const parseOccasions = (val) => {
  if (Array.isArray(val)) return val.map((v) => cleanString(String(v), 80)).filter(Boolean);
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((s) => cleanString(s, 80))
      .filter(Boolean);
  }
  return ['Corporate Events', 'Employee Appreciation'];
};

const getProducts = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const page = toPositiveInt(req.query.page, 1);
    const limit = Math.min(toPositiveInt(req.query.limit, 12), 100);
    const skip = (page - 1) * limit;

    const filter = {};

    if (!(isAdmin && req.query.includeInactive === 'true')) {
      filter.isActive = true;
    } else if (req.query.status === 'active') {
      filter.isActive = true;
    } else if (req.query.status === 'inactive') {
      filter.isActive = false;
    }

    if (req.query.inStockOnly === 'true') {
      filter.stock = { $gt: 0 };
    } else if (req.query.stockStatus === 'low') {
      filter.stock = { $gt: 0, $lte: 20 };
    } else if (req.query.stockStatus === 'out') {
      filter.stock = 0;
    }

    if (req.query.search) {
      const q = cleanString(req.query.search, 120);
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { productId: regex }, { material: regex }, { description: regex }];
    }

    if (req.query.category && isValidObjectId(req.query.category)) {
      filter.category = req.query.category;
    }

    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) {
        const minP = toNonNegativeNumber(req.query.minPrice);
        if (minP !== null) filter.price.$gte = minP;
      }
      if (req.query.maxPrice) {
        const maxP = toNonNegativeNumber(req.query.maxPrice);
        if (maxP !== null) filter.price.$lte = maxP;
      }
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (req.query.minScore) {
      const minS = toNonNegativeNumber(req.query.minScore);
      if (minS !== null) {
        filter.sustainabilityScore = { $gte: minS };
      }
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popularity: { popularityCount: -1, sustainabilityScore: -1 },
      score_desc: { sustainabilityScore: -1 },
      newest: { createdAt: -1 },
    };
    const sort = sortMap[req.query.sort] || { popularityCount: -1, createdAt: -1 };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name isActive')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid product ID.', 400));
    }

    const product = await Product.findById(id).populate('category', 'name');
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    if (!product.isActive && req.user?.role !== 'admin') {
      return next(new AppError('Product is currently unavailable.', 404));
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const productId = cleanString(req.body.productId, 40).toUpperCase();
    const name = cleanString(req.body.name, 150);
    const description = cleanString(req.body.description, 1200);
    const category = req.body.category;
    const price = Number(req.body.price);
    const material = cleanString(req.body.material, 150);
    const sustainabilityScore = Number(req.body.sustainabilityScore);
    const sustainabilityDetails = cleanString(req.body.sustainabilityDetails, 600);
    const stock = Number.parseInt(req.body.stock, 10);
    const customizationAvailable = parseBoolean(req.body.customizationAvailable, true);
    const isActive = parseBoolean(req.body.isActive, true);
    const occasions = parseOccasions(req.body.occasions);

    if (!productId || !name || !description || !category || !material) {
      return next(
        new AppError('Product ID, name, description, category, and material are required.', 400)
      );
    }
    if (!isValidObjectId(category)) {
      return next(new AppError('Please select a valid category.', 400));
    }
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return next(new AppError('Selected category does not exist.', 404));
    }
    if (Number.isNaN(price) || price <= 0) {
      return next(new AppError('Product price must be greater than zero.', 400));
    }
    if (Number.isNaN(stock) || stock < 0) {
      return next(new AppError('Stock quantity cannot be negative.', 400));
    }
    if (
      Number.isNaN(sustainabilityScore) ||
      sustainabilityScore < 0 ||
      sustainabilityScore > 100
    ) {
      return next(new AppError('Sustainability score must be between 0 and 100.', 400));
    }

    let image = cleanString(req.body.image, 500);
    if (req.file) {
      image = await uploadBuffer(req.file, 'ecogift-products');
    }
    if (!image) {
      return next(new AppError('Please provide a product image or upload an image file.', 400));
    }

    const product = await Product.create({
      productId,
      name,
      description,
      category,
      price,
      image,
      material,
      sustainabilityScore,
      sustainabilityDetails,
      stock,
      customizationAvailable,
      occasions,
      isActive,
    });

    const populated = await product.populate('category', 'name');

    res.status(201).json({
      success: true,
      message: 'Product added to catalogue.',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid product ID.', 400));
    }

    const product = await Product.findById(id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    if (req.body.productId !== undefined) {
      const code = cleanString(req.body.productId, 40).toUpperCase();
      if (!code) return next(new AppError('Product ID cannot be empty.', 400));
      product.productId = code;
    }
    if (req.body.name !== undefined) {
      const name = cleanString(req.body.name, 150);
      if (!name) return next(new AppError('Product name cannot be empty.', 400));
      product.name = name;
    }
    if (req.body.description !== undefined) {
      product.description = cleanString(req.body.description, 1200);
    }
    if (req.body.category !== undefined) {
      if (!isValidObjectId(req.body.category)) {
        return next(new AppError('Invalid category selected.', 400));
      }
      const cat = await Category.findById(req.body.category);
      if (!cat) return next(new AppError('Selected category not found.', 404));
      product.category = req.body.category;
    }
    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (Number.isNaN(price) || price <= 0) {
        return next(new AppError('Product price must be greater than zero.', 400));
      }
      product.price = price;
    }
    if (req.body.stock !== undefined) {
      const stock = Number.parseInt(req.body.stock, 10);
      if (Number.isNaN(stock) || stock < 0) {
        return next(new AppError('Stock quantity cannot be negative.', 400));
      }
      product.stock = stock;
    }
    if (req.body.sustainabilityScore !== undefined) {
      const score = Number(req.body.sustainabilityScore);
      if (Number.isNaN(score) || score < 0 || score > 100) {
        return next(new AppError('Sustainability score must be between 0 and 100.', 400));
      }
      product.sustainabilityScore = score;
    }
    if (req.body.material !== undefined) {
      product.material = cleanString(req.body.material, 150);
    }
    if (req.body.sustainabilityDetails !== undefined) {
      product.sustainabilityDetails = cleanString(req.body.sustainabilityDetails, 600);
    }
    if (req.body.customizationAvailable !== undefined) {
      product.customizationAvailable = parseBoolean(req.body.customizationAvailable, true);
    }
    if (req.body.isActive !== undefined) {
      product.isActive = parseBoolean(req.body.isActive, true);
    }
    if (req.body.occasions !== undefined) {
      product.occasions = parseOccasions(req.body.occasions);
    }
    if (req.file) {
      product.image = await uploadBuffer(req.file, 'ecogift-products');
    } else if (req.body.image) {
      product.image = cleanString(req.body.image, 500);
    }

    await product.save();
    const populated = await product.populate('category', 'name');

    res.json({
      success: true,
      message: 'Product updated successfully.',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

const updateProductStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid product ID.', 400));
    }

    const stock = Number.parseInt(req.body.stock, 10);
    if (Number.isNaN(stock) || stock < 0) {
      return next(new AppError('Stock quantity must be zero or greater.', 400));
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { stock },
      { new: true, runValidators: true }
    ).populate('category', 'name');

    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    res.json({
      success: true,
      message: 'Inventory stock updated.',
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid product ID.', 400));
    }

    const product = await Product.findById(id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const [referencedInOrders, referencedInQuotations] = await Promise.all([
      Order.exists({ 'itemsSnapshot.productId': product._id }),
      Quotation.exists({ 'itemsSnapshot.productId': product._id }),
    ]);

    if (referencedInOrders || referencedInQuotations) {
      product.isActive = false;
      product.stock = 0;
      await product.save();
      return res.json({
        success: true,
        archived: true,
        message:
          'Product is linked to existing orders or quotations, so it has been deactivated to preserve transaction history.',
        data: product,
      });
    }

    await Product.findByIdAndDelete(id);
    res.json({
      success: true,
      archived: false,
      message: 'Product permanently deleted.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
};
