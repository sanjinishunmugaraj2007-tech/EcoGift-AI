const crypto = require('crypto');
const Order = require('../models/Order');
const Hamper = require('../models/Hamper');
const Quotation = require('../models/Quotation');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const { isValidObjectId, isValidEmail, isValidPhone } = require('../utils/validators');
const { calculateHamperPricing } = require('../services/pricingService');
const { deductStockAndExecute, restoreStock } = require('../services/stockService');

const generateOrderNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ORD-${y}${m}${d}-${suffix}`;
};

const createOrder = async (req, res, next) => {
  try {
    const companyName = cleanString(req.body.companyName, 160);
    const contactPerson = cleanString(req.body.contactPerson, 120);
    const phone = cleanString(req.body.phone, 30);
    const email = cleanString(req.body.email, 160).toLowerCase();
    const customizationInstructions = cleanString(req.body.customizationInstructions || '', 1000);
    const { hamperId, quotationId, requestedDeliveryDate, deliveryAddress } = req.body;
    const requestedHampers = Number.parseInt(req.body.quantity, 10);

    if (!companyName || !contactPerson || !phone || !email) {
      return next(new AppError('Company name, contact person, phone, and email are required.', 400));
    }
    if (!isValidEmail(email)) {
      return next(new AppError('Please provide a valid contact email.', 400));
    }
    if (!isValidPhone(phone)) {
      return next(new AppError('Please provide a valid contact phone number.', 400));
    }
    if (
      !deliveryAddress ||
      !cleanString(deliveryAddress.street, 200) ||
      !cleanString(deliveryAddress.city, 100) ||
      !cleanString(deliveryAddress.state, 100) ||
      !cleanString(deliveryAddress.postalCode, 20)
    ) {
      return next(new AppError('Complete delivery address (street, city, state, postal code) is required.', 400));
    }
    if (!requestedDeliveryDate) {
      return next(new AppError('Requested delivery date is required.', 400));
    }

    const deliveryDateObj = new Date(requestedDeliveryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(deliveryDateObj.getTime()) || deliveryDateObj < today) {
      return next(new AppError('Requested delivery date must be today or a future date.', 400));
    }

    let sourceItems = [];
    let personalization = {};
    let includeEcoPackaging = true;
    let occasion = cleanString(req.body.occasion || 'Corporate Events', 100);
    let linkedQuotation = null;
    let linkedHamper = null;

    if (quotationId) {
      if (!isValidObjectId(quotationId)) {
        return next(new AppError('Invalid quotation reference.', 400));
      }
      linkedQuotation = await Quotation.findOne({ _id: quotationId, userId: req.user._id });
      if (!linkedQuotation) {
        return next(new AppError('Selected quotation not found.', 404));
      }
      if (linkedQuotation.status === 'Converted') {
        return next(new AppError('This quotation has already been converted into an order.', 400));
      }
      sourceItems = linkedQuotation.itemsSnapshot.map((i) => ({
        productId: i.productId,
        quantity: i.quantityPerHamper,
      }));
      personalization = linkedQuotation.personalizationSnapshot || {};
      includeEcoPackaging = linkedQuotation.personalizationSnapshot?.includeEcoPackaging !== false;
      occasion = linkedQuotation.occasion;
      if (linkedQuotation.hamperId) {
        linkedHamper = await Hamper.findOne({ _id: linkedQuotation.hamperId, userId: req.user._id });
      }
    } else if (hamperId) {
      if (!isValidObjectId(hamperId)) {
        return next(new AppError('Invalid hamper reference.', 400));
      }
      linkedHamper = await Hamper.findOne({ _id: hamperId, userId: req.user._id });
      if (!linkedHamper) {
        return next(new AppError('Selected hamper not found.', 404));
      }
      sourceItems = linkedHamper.items;
      personalization = linkedHamper.personalization || {};
      includeEcoPackaging = linkedHamper.includeEcoPackaging !== false;
      occasion = linkedHamper.occasion || occasion;
    } else {
      return next(new AppError('Please select a saved hamper or quotation to place an order.', 400));
    }

    const quantity = Number.isNaN(requestedHampers)
      ? linkedQuotation?.recipientCount || linkedHamper?.hamperCount || 1
      : requestedHampers;

    // Authoritative backend price & stock verification
    const pricing = await calculateHamperPricing({
      items: sourceItems,
      hamperCount: quantity,
      personalization,
      includeEcoPackaging,
      allowOutOfStockDraft: false,
    });

    const sanitizedAddress = {
      street: cleanString(deliveryAddress.street, 200),
      city: cleanString(deliveryAddress.city, 100),
      state: cleanString(deliveryAddress.state, 100),
      postalCode: cleanString(deliveryAddress.postalCode, 20),
      country: cleanString(deliveryAddress.country || 'India', 80),
    };

    const createdOrder = await deductStockAndExecute(pricing.itemsSnapshot, async (session) => {
      const orderPayload = {
        orderNumber: generateOrderNumber(),
        userId: req.user._id,
        quotationId: linkedQuotation?._id || null,
        hamperId: linkedHamper?._id || null,
        companyName,
        contactPerson,
        phone,
        email,
        occasion,
        itemsSnapshot: pricing.itemsSnapshot,
        deliveryAddress: sanitizedAddress,
        quantity: pricing.hamperCount,
        requestedDeliveryDate: deliveryDateObj,
        customizationInstructions,
        personalizationSnapshot: {
          includeMessageCard: Boolean(personalization.includeMessageCard),
          message: personalization.message || '',
          includeBranding: Boolean(personalization.includeBranding),
          brandingNotes: personalization.brandingNotes || '',
          logoUrl: personalization.logoUrl || '',
          includeEcoPackaging,
        },
        pricingSnapshot: {
          unitHamperPrice: pricing.unitHamperPrice,
          subtotal: pricing.subtotal,
          personalizationCharge: pricing.personalizationCharge,
          packagingCharge: pricing.packagingCharge,
          discount: pricing.discount,
          tax: pricing.tax,
        },
        totalAmount: pricing.total,
        orderStatus: 'Pending',
        statusHistory: [
          {
            status: 'Pending',
            note: 'Bulk order submitted by customer.',
            updatedBy: req.user._id,
          },
        ],
      };

      const opts = session ? { session } : undefined;
      const [orderDoc] = await Order.create([orderPayload], opts);

      if (linkedQuotation) {
        linkedQuotation.status = 'Converted';
        await linkedQuotation.save(opts);
      }
      if (linkedHamper) {
        linkedHamper.status = 'ordered';
        await linkedHamper.save(opts);
      }

      return orderDoc;
    });

    res.status(201).json({
      success: true,
      message: `Bulk order ${createdOrder.orderNumber} placed successfully.`,
      data: createdOrder,
    });
  } catch (err) {
    next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.status && req.query.status !== 'All') {
      filter.orderStatus = req.query.status;
    }

    const orders = await Order.find(filter)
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

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid order ID.', 400));
    }

    const query = req.user.role === 'admin' ? { _id: id } : { _id: id, userId: req.user._id };
    const order = await Order.findOne(query)
      .populate('userId', 'name companyName email phone')
      .populate('quotationId', 'quotationNumber');

    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

const cancelMyOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid order ID.', 400));
    }

    const order = await Order.findOne({ _id: id, userId: req.user._id });
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }
    if (order.orderStatus !== 'Pending') {
      return next(
        new AppError('Only pending orders can be cancelled directly by the customer.', 400)
      );
    }

    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      note: 'Cancelled by customer prior to approval.',
      updatedBy: req.user._id,
    });
    await order.save();
    await restoreStock(order.itemsSnapshot);

    res.json({
      success: true,
      message: 'Order cancelled and reserved inventory restored.',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
};
