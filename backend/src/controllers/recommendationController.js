const Recommendation = require('../models/Recommendation');
const AppError = require('../utils/AppError');
const { cleanString } = require('../utils/sanitize');
const { generateGiftRecommendations } = require('../services/aiRecommendationService');

const ALLOWED_OCCASIONS = [
  'Employee Welcome Kit',
  'Employee Appreciation',
  'Festivals',
  'Corporate Events',
  'Client Gifting',
  'Annual Celebrations',
  'Other',
];

const createRecommendation = async (req, res, next) => {
  try {
    const occasion = cleanString(req.body.occasion, 80);
    const budgetPerHamper = Number(req.body.budgetPerHamper);
    const recipients = Number.parseInt(req.body.recipients, 10);
    const preferredCategories = Array.isArray(req.body.preferredCategories)
      ? req.body.preferredCategories.map((c) => cleanString(String(c), 100)).filter(Boolean)
      : [];
    const sustainabilityPreference = Math.min(
      100,
      Math.max(0, Number(req.body.sustainabilityPreference ?? 75))
    );
    const personalizationRequired = Boolean(req.body.personalizationRequired);
    const additionalPreferences = cleanString(req.body.additionalPreferences || '', 500);

    if (!occasion || !ALLOWED_OCCASIONS.includes(occasion)) {
      return next(new AppError('Please select a valid gifting occasion.', 400));
    }
    if (Number.isNaN(budgetPerHamper) || budgetPerHamper < 100) {
      return next(new AppError('Budget per hamper must be at least ₹100.', 400));
    }
    if (Number.isNaN(recipients) || recipients < 1 || recipients > 50000) {
      return next(new AppError('Number of recipients must be between 1 and 50,000.', 400));
    }

    const requirements = {
      occasion,
      budgetPerHamper,
      recipients,
      preferredCategories,
      sustainabilityPreference,
      personalizationRequired,
      additionalPreferences,
    };

    const result = await generateGiftRecommendations(requirements);

    const record = await Recommendation.create({
      userId: req.user._id,
      requirements,
      recommendedProductIds: result.items.map((i) => i.product._id),
      recommendedItems: result.items.map((i) => ({
        productId: i.product._id,
        reason: i.reason,
      })),
      recommendationReason: result.summary,
      estimatedPrice: result.estimatedPrice,
      remainingBudget: result.remainingBudget,
      engineMode: result.engineMode,
    });

    res.status(201).json({
      success: true,
      data: {
        id: record._id,
        requirements,
        summary: result.summary,
        estimatedPrice: result.estimatedPrice,
        remainingBudget: result.remainingBudget,
        items: result.items.map((i) => ({
          product: i.product,
          reason: i.reason,
        })),
        createdAt: record.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getMyRecommendations = async (req, res, next) => {
  try {
    const history = await Recommendation.find({ userId: req.user._id })
      .populate({
        path: 'recommendedItems.productId',
        populate: { path: 'category', select: 'name' },
      })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: history,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRecommendation,
  getMyRecommendations,
};
