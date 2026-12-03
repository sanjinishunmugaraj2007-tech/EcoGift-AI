const Hamper = require('../models/Hamper');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const { isValidObjectId } = require('../utils/validators');
const { calculateHamperPricing } = require('../services/pricingService');
const { uploadBuffer } = require('../services/uploadService');

const getMyHampers = async (req, res, next) => {
  try {
    const hampers = await Hamper.find({ userId: req.user._id })
      .populate({
        path: 'items.productId',
        populate: { path: 'category', select: 'name' },
      })
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: hampers,
    });
  } catch (err) {
    next(err);
  }
};

const previewPricing = async (req, res, next) => {
  try {
    const {
      items = [],
      hamperCount = 25,
      personalization = {},
      includeEcoPackaging = true,
    } = req.body;

    const pricing = await calculateHamperPricing({
      items,
      hamperCount,
      personalization,
      includeEcoPackaging,
      allowOutOfStockDraft: true,
    });

    res.json({
      success: true,
      data: pricing,
    });
  } catch (err) {
    next(err);
  }
};

const uploadLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please select a logo image file to upload.', 400));
    }
    const logoUrl = await uploadBuffer(req.file, 'ecogift-logos');
    res.json({
      success: true,
      message: 'Company logo uploaded.',
      logoUrl,
    });
  } catch (err) {
    next(err);
  }
};

const saveHamper = async (req, res, next) => {
  try {
    const {
      hamperId,
      name,
      items = [],
      hamperCount = 25,
      occasion = 'Corporate Events',
      budget = 0,
      personalization = {},
      includeEcoPackaging = true,
    } = req.body;

    const pricing = await calculateHamperPricing({
      items,
      hamperCount,
      personalization,
      includeEcoPackaging: Boolean(includeEcoPackaging),
      allowOutOfStockDraft: false,
    });

    const sanitizedPersonalization = {
      includeMessageCard: Boolean(personalization.includeMessageCard),
      message: cleanString(personalization.message || '', 500),
      includeBranding: Boolean(personalization.includeBranding),
      brandingNotes: cleanString(personalization.brandingNotes || '', 500),
      logoUrl: cleanString(personalization.logoUrl || '', 500),
    };

    const payload = {
      userId: req.user._id,
      name: cleanString(name || 'Custom Sustainable Hamper', 140),
      items: pricing.validatedItems,
      hamperCount: pricing.hamperCount,
      occasion: cleanString(occasion, 100) || 'Corporate Events',
      budget: Math.max(0, Number(budget) || 0),
      personalization: sanitizedPersonalization,
      includeEcoPackaging: Boolean(includeEcoPackaging),
      unitSubtotal: pricing.unitProductSubtotal,
      totalPrice: pricing.total,
      status: 'draft',
    };

    let hamper;
    if (hamperId) {
      if (!isValidObjectId(hamperId)) {
        return next(new AppError('Invalid hamper ID.', 400));
      }
      hamper = await Hamper.findOne({ _id: hamperId, userId: req.user._id });
      if (!hamper) {
        return next(new AppError('Hamper not found.', 404));
      }
      Object.assign(hamper, payload);
      await hamper.save();
    } else {
      hamper = await Hamper.create(payload);
    }

    const populated = await Hamper.findById(hamper._id).populate({
      path: 'items.productId',
      populate: { path: 'category', select: 'name' },
    });

    res.status(hamperId ? 200 : 201).json({
      success: true,
      message: hamperId ? 'Hamper updated successfully.' : 'Hamper saved successfully.',
      data: populated,
      pricing,
    });
  } catch (err) {
    next(err);
  }
};

const deleteHamper = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new AppError('Invalid hamper ID.', 400));
    }

    const deleted = await Hamper.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return next(new AppError('Hamper not found.', 404));
    }

    res.json({
      success: true,
      message: 'Hamper removed.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyHampers,
  previewPricing,
  uploadLogo,
  saveHamper,
  deleteHamper,
};
