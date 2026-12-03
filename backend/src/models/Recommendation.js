const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requirements: {
      occasion: { type: String, required: true },
      budgetPerHamper: { type: Number, required: true, min: 1 },
      recipients: { type: Number, required: true, min: 1 },
      preferredCategories: [{ type: String }],
      sustainabilityPreference: { type: Number, default: 70 },
      personalizationRequired: { type: Boolean, default: false },
      additionalPreferences: { type: String, default: '' },
    },
    recommendedProductIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    recommendedItems: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        reason: { type: String, required: true },
      },
    ],
    recommendationReason: {
      type: String,
      required: true,
    },
    estimatedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    remainingBudget: {
      type: Number,
      default: 0,
    },
    engineMode: {
      type: String,
      enum: ['ai', 'rule'],
      default: 'rule',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);
