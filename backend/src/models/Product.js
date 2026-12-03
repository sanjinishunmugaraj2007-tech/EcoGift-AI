const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: 1200,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [1, 'Price must be greater than zero'],
    },
    image: {
      type: String,
      required: [true, 'Product image is required'],
      trim: true,
    },
    material: {
      type: String,
      required: [true, 'Material information is required'],
      trim: true,
      maxlength: 150,
    },
    sustainabilityScore: {
      type: Number,
      required: [true, 'Sustainability score is required'],
      min: [0, 'Sustainability score cannot be below 0'],
      max: [100, 'Sustainability score cannot exceed 100'],
      index: true,
    },
    sustainabilityDetails: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    customizationAvailable: {
      type: Boolean,
      default: true,
    },
    occasions: {
      type: [String],
      default: ['Corporate Events', 'Employee Appreciation'],
    },
    popularityCount: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 'text', description: 'text', material: 'text', productId: 'text' });

module.exports = mongoose.model('Product', productSchema);
