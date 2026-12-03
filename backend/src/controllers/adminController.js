const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Quotation = require('../models/Quotation');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const { isValidObjectId } = require('../utils/validators');
const { restoreStock } = require('../services/stockService');

const ALLOWED_TRANSITIONS = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
  Rejected: [],
};

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      lowStockProducts,
      revenueAgg,
      statusDistribution,
      monthlyStats,
      popularProducts,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Pending' }),
      Product.find({ stock: { $lte: 20 }, isActive: true })
        .populate('category', 'name')
        .sort({ stock: 1 })
        .limit(8),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            orders: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Product.find({ isActive: true })
        .populate('category', 'name')
        .sort({ popularityCount: -1 })
        .limit(5),
      Order.find()
        .populate('userId', 'name companyName email')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalProducts,
          totalCustomers,
          totalOrders,
          pendingOrders,
          totalRevenue,
          lowStockCount: lowStockProducts.length,
        },
        lowStockProducts,
        statusDistribution: statusDistribution.map((s) => ({
          status: s._id,
          count: s.count,
          amount: s.amount,
        })),
        monthlyStats: monthlyStats.map((m) => ({
          label: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          orders: m.orders,
          revenue: m.revenue,
        })),
        popularProducts,
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getCustomers = async (req, res, next) => {
  try {
    const filter = { role: 'user' };
    if (req.query.search) {
      const q = cleanString(req.query.search, 120);
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { companyName: regex }, { email: regex }];
    }

    const customers = await User.find(filter).sort({ createdAt: -1 }).lean();

    const orderAgg = await Order.aggregate([
      {
        $group: {
          _id: '$userId',
          orderCount: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['Cancelled', 'Rejected']] },
                0,
                '$totalAmount',
              ],
            },
          },
        },
      },
    ]);
    const orderMap = new Map(orderAgg.map((o) => [String(o._id), o]));

    const enriched = customers.map((c) => {
      const stats = orderMap.get(String(c._id)) || { orderCount: 0, totalSpent: 0 };
      return {
        ...c,
        orderCount: stats.orderCount,
        totalSpent: stats.totalSpent,
      };
    });

    res.json({
      success: true,
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
};

const getCustomerDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid customer ID.', 400));
    }

    const customer = await User.findOne({ _id: id, role: 'user' });
    if (!customer) {
      return next(new AppError('Customer not found.', 404));
    }

    const [orders, quotations] = await Promise.all([
      Order.find({ userId: id }).sort({ createdAt: -1 }),
      Quotation.find({ userId: id }).sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      data: {
        customer,
        orders,
        quotations,
      },
    });
  } catch (err) {
    next(err);
  }
};

const toggleCustomerStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid customer ID.', 400));
    }

    const customer = await User.findOne({ _id: id, role: 'user' });
    if (!customer) {
      return next(new AppError('Customer not found.', 404));
    }

    customer.accountStatus = customer.accountStatus === 'active' ? 'disabled' : 'active';
    await customer.save();

    res.json({
      success: true,
      message: `Customer account ${
        customer.accountStatus === 'active' ? 'reactivated' : 'disabled'
      }.`,
      data: customer,
    });
  } catch (err) {
    next(err);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.orderStatus = req.query.status;
    }
    if (req.query.search) {
      const q = cleanString(req.query.search, 120);
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ orderNumber: regex }, { companyName: regex }, { contactPerson: regex }];
    }

    const orders = await Order.find(filter)
      .populate('userId', 'name companyName email phone')
      .populate('quotationId', 'quotationNumber')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid order ID.', 400));
    }

    const nextStatus = cleanString(req.body.orderStatus, 40);
    const adminNotes = cleanString(req.body.adminNotes || '', 800);
    const rejectionReason = cleanString(req.body.rejectionReason || '', 500);

    const order = await Order.findById(id);
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    const allowed = ALLOWED_TRANSITIONS[order.orderStatus] || [];
    if (!allowed.includes(nextStatus)) {
      return next(
        new AppError(
          `Cannot transition order from "${order.orderStatus}" to "${nextStatus}".`,
          400
        )
      );
    }

    if (nextStatus === 'Rejected' && !rejectionReason) {
      return next(new AppError('Please provide a reason for rejecting this order.', 400));
    }

    const previousStatus = order.orderStatus;
    order.orderStatus = nextStatus;
    if (adminNotes) order.adminNotes = adminNotes;
    if (nextStatus === 'Rejected') order.rejectionReason = rejectionReason;

    order.statusHistory.push({
      status: nextStatus,
      note:
        nextStatus === 'Rejected'
          ? `Rejected: ${rejectionReason}`
          : adminNotes || `Order updated from ${previousStatus} to ${nextStatus}.`,
      updatedBy: req.user._id,
    });

    await order.save();

    // Restore stock when transitioning to Cancelled or Rejected
    if (nextStatus === 'Rejected' || nextStatus === 'Cancelled') {
      await restoreStock(order.itemsSnapshot);
    }

    const populated = await Order.findById(order._id)
      .populate('userId', 'name companyName email phone')
      .populate('quotationId', 'quotationNumber');

    res.json({
      success: true,
      message: `Order status updated to ${nextStatus}.`,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

const getAllQuotations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }

    const quotations = await Quotation.find(filter)
      .populate('userId', 'name companyName email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: quotations,
    });
  } catch (err) {
    next(err);
  }
};

const updateQuotationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid quotation ID.', 400));
    }

    const status = cleanString(req.body.status, 40);
    const adminNotes = cleanString(req.body.adminNotes || '', 500);
    const allowed = ['Generated', 'Reviewed', 'Approved', 'Converted', 'Expired'];
    if (!allowed.includes(status)) {
      return next(new AppError('Invalid quotation status.', 400));
    }

    const quotation = await Quotation.findByIdAndUpdate(
      id,
      { status, adminNotes },
      { new: true }
    ).populate('userId', 'name companyName email phone');

    if (!quotation) {
      return next(new AppError('Quotation not found.', 404));
    }

    res.json({
      success: true,
      message: 'Quotation updated successfully.',
      data: quotation,
    });
  } catch (err) {
    next(err);
  }
};

const getReports = async (req, res, next) => {
  try {
    const [
      salesSummary,
      monthlyRevenue,
      categorySales,
      popularProducts,
      customerOrderStats,
      orderStatusStats,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$totalAmount' },
            totalOrders: { $sum: 1 },
            totalHampers: { $sum: '$quantity' },
            avgOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
            hampers: { $sum: '$quantity' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        { $unwind: '$itemsSnapshot' },
        {
          $group: {
            _id: '$itemsSnapshot.categoryName',
            unitsSold: { $sum: '$itemsSnapshot.totalProductUnits' },
            revenue: { $sum: '$itemsSnapshot.lineTotal' },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        { $unwind: '$itemsSnapshot' },
        {
          $group: {
            _id: '$itemsSnapshot.productId',
            name: { $first: '$itemsSnapshot.name' },
            productCode: { $first: '$itemsSnapshot.productCode' },
            categoryName: { $first: '$itemsSnapshot.categoryName' },
            unitsSold: { $sum: '$itemsSnapshot.totalProductUnits' },
            revenue: { $sum: '$itemsSnapshot.lineTotal' },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 10 },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: '$userId',
            companyName: { $first: '$companyName' },
            orderCount: { $sum: 1 },
            totalHampers: { $sum: '$quantity' },
            totalSpent: {
              $sum: {
                $cond: [
                  { $in: ['$orderStatus', ['Cancelled', 'Rejected']] },
                  0,
                  '$totalAmount',
                ],
              },
            },
          },
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' },
          },
        },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        summary: salesSummary[0] || {
          totalSales: 0,
          totalOrders: 0,
          totalHampers: 0,
          avgOrderValue: 0,
        },
        monthlyRevenue: monthlyRevenue.map((m) => ({
          period: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          revenue: m.revenue,
          orders: m.orders,
          hampers: m.hampers,
        })),
        categorySales: categorySales.map((c) => ({
          category: c._id || 'Uncategorized',
          unitsSold: c.unitsSold,
          revenue: c.revenue,
        })),
        popularProducts,
        customerOrderStats,
        orderStatusStats: orderStatusStats.map((s) => ({
          status: s._id,
          count: s.count,
          totalAmount: s.totalAmount,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  getCustomers,
  getCustomerDetails,
  toggleCustomerStatus,
  getAllOrders,
  updateOrderStatus,
  getAllQuotations,
  updateQuotationStatus,
  getReports,
};
