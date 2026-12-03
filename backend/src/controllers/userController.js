const User = require('../models/User');
const Order = require('../models/Order');
const Quotation = require('../models/Quotation');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const { isValidPhone, isValidObjectId } = require('../utils/validators');

const getDashboardOverview = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalQuotations,
      recentOrders,
      userWithViews,
    ] = await Promise.all([
      Order.countDocuments({ userId }),
      Order.countDocuments({ userId, orderStatus: { $in: ['Pending', 'Approved', 'Processing', 'Shipped'] } }),
      Order.countDocuments({ userId, orderStatus: 'Delivered' }),
      Quotation.countDocuments({ userId }),
      Order.find({ userId }).sort({ createdAt: -1 }).limit(5),
      User.findById(userId).populate({
        path: 'recentlyViewedProducts',
        match: { isActive: true },
        populate: { path: 'category', select: 'name' },
      }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalOrders,
          pendingOrders,
          completedOrders,
          totalQuotations,
        },
        recentOrders,
        recentlyViewedProducts: (userWithViews?.recentlyViewedProducts || []).slice(0, 6),
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const name = cleanString(req.body.name, 120);
    const companyName = cleanString(req.body.companyName, 160);
    const phone = cleanString(req.body.phone, 30);

    if (!name || !companyName || !phone) {
      return next(new AppError('Name, company name, and phone number are required.', 400));
    }
    if (!isValidPhone(phone)) {
      return next(new AppError('Please provide a valid phone number.', 400));
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name, companyName, phone },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: updated._id,
        name: updated.name,
        companyName: updated.companyName,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        accountStatus: updated.accountStatus,
        createdAt: updated.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

const trackProductView = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!isValidObjectId(productId)) {
      return next(new AppError('Invalid product identifier.', 400));
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const user = await User.findById(req.user._id);
    const filtered = (user.recentlyViewedProducts || []).filter(
      (id) => String(id) !== String(product._id)
    );
    user.recentlyViewedProducts = [product._id, ...filtered].slice(0, 8);
    await user.save();

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardOverview,
  updateProfile,
  trackProductView,
};
