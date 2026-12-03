const crypto = require('crypto');
const Quotation = require('../models/Quotation');
const Hamper = require('../models/Hamper');
const AppError = require('../utils/AppError');
const { isValidObjectId } = require('../utils/validators');
const { calculateHamperPricing } = require('../services/pricingService');
const { streamQuotationPDF } = require('../services/pdfService');

const generateQuotationNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `QT-${y}${m}${d}-${suffix}`;
};

const createQuotation = async (req, res, next) => {
  try {
    const { hamperId } = req.body;
    if (!hamperId || !isValidObjectId(hamperId)) {
      return next(new AppError('A valid saved hamper is required to generate a quotation.', 400));
    }

    const hamper = await Hamper.findOne({ _id: hamperId, userId: req.user._id });
    if (!hamper) {
      return next(new AppError('Hamper not found.', 404));
    }

    const recipientCount = Number.parseInt(
      req.body.recipientCount || hamper.hamperCount || 1,
      10
    );

    const pricing = await calculateHamperPricing({
      items: hamper.items,
      hamperCount: recipientCount,
      personalization: hamper.personalization,
      includeEcoPackaging: hamper.includeEcoPackaging,
      allowOutOfStockDraft: false,
    });

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 15);

    const quotation = await Quotation.create({
      quotationNumber: generateQuotationNumber(),
      userId: req.user._id,
      hamperId: hamper._id,
      occasion: hamper.occasion || 'Corporate Events',
      recipientCount: pricing.hamperCount,
      customerSnapshot: {
        name: req.user.name,
        companyName: req.user.companyName,
        email: req.user.email,
        phone: req.user.phone,
      },
      itemsSnapshot: pricing.itemsSnapshot.map((item) => ({
        productId: item.productId,
        productCode: item.productCode,
        name: item.name,
        categoryName: item.categoryName,
        material: item.material,
        sustainabilityScore: item.sustainabilityScore,
        image: item.image,
        unitPrice: item.unitPrice,
        quantityPerHamper: item.quantityPerHamper,
        lineTotalPerHamper: item.lineTotalPerHamper,
      })),
      personalizationSnapshot: {
        includeMessageCard: Boolean(hamper.personalization?.includeMessageCard),
        message: hamper.personalization?.message || '',
        includeBranding: Boolean(hamper.personalization?.includeBranding),
        brandingNotes: hamper.personalization?.brandingNotes || '',
        logoUrl: hamper.personalization?.logoUrl || '',
        includeEcoPackaging: Boolean(hamper.includeEcoPackaging),
      },
      unitHamperPrice: pricing.unitHamperPrice,
      subtotal: pricing.subtotal,
      personalizationCharge: pricing.personalizationCharge,
      packagingCharge: pricing.packagingCharge,
      discount: pricing.discount,
      tax: pricing.tax,
      total: pricing.total,
      status: 'Generated',
      validUntil,
    });

    hamper.hamperCount = pricing.hamperCount;
    hamper.unitSubtotal = pricing.unitProductSubtotal;
    hamper.totalPrice = pricing.total;
    hamper.status = 'quoted';
    await hamper.save();

    res.status(201).json({
      success: true,
      message: 'Quotation generated successfully.',
      data: quotation,
    });
  } catch (err) {
    next(err);
  }
};

const getMyQuotations = async (req, res, next) => {
  try {
    const quotations = await Quotation.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: quotations,
    });
  } catch (err) {
    next(err);
  }
};

const getQuotationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid quotation ID.', 400));
    }

    const query = req.user.role === 'admin' ? { _id: id } : { _id: id, userId: req.user._id };
    const quotation = await Quotation.findOne(query);

    if (!quotation) {
      return next(new AppError('Quotation not found.', 404));
    }

    res.json({
      success: true,
      data: quotation,
    });
  } catch (err) {
    next(err);
  }
};

const downloadQuotationPdf = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid quotation ID.', 400));
    }

    const query = req.user.role === 'admin' ? { _id: id } : { _id: id, userId: req.user._id };
    const quotation = await Quotation.findOne(query);

    if (!quotation) {
      return next(new AppError('Quotation not found.', 404));
    }

    streamQuotationPDF(quotation, res);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createQuotation,
  getMyQuotations,
  getQuotationById,
  downloadQuotationPdf,
};
