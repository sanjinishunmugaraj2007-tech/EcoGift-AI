const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const PERSONALIZATION_MESSAGE_CHARGE_PER_HAMPER = 25;
const PERSONALIZATION_BRANDING_CHARGE_PER_HAMPER = 45;
const ECO_PACKAGING_CHARGE_PER_HAMPER = 60;
const TAX_RATE = 0.18; // 18% GST

const getVolumeDiscountRate = (hamperCount) => {
  if (hamperCount >= 200) return 0.1; // 10%
  if (hamperCount >= 50) return 0.05; // 5%
  return 0;
};

const roundCurrency = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

/**
 * Validates all items against live MongoDB product catalog, verifies stock for the
 * requested bulk hamper count, and computes authoritative backend pricing.
 */
const calculateHamperPricing = async ({
  items = [],
  hamperCount = 1,
  personalization = {},
  includeEcoPackaging = true,
  allowOutOfStockDraft = false,
}) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Please add at least one product to the hamper.', 400);
  }

  const count = Number.parseInt(hamperCount, 10);
  if (Number.isNaN(count) || count < 1 || count > 50000) {
    throw new AppError('Number of hampers must be between 1 and 50,000.', 400);
  }

  // Merge duplicate product entries safely
  const mergedQtyMap = new Map();
  for (const entry of items) {
    const prodId = String(entry.productId?._id || entry.productId || '');
    const qty = Number.parseInt(entry.quantity, 10);
    if (!prodId || Number.isNaN(qty) || qty < 1 || qty > 20) {
      throw new AppError('Each hamper item must have a valid product and quantity (1–20).', 400);
    }
    mergedQtyMap.set(prodId, (mergedQtyMap.get(prodId) || 0) + qty);
  }

  const productIds = Array.from(mergedQtyMap.keys());
  const products = await Product.find({ _id: { $in: productIds } }).populate('category', 'name');
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const validatedItems = [];
  const itemsSnapshot = [];
  let unitProductSubtotal = 0;

  for (const [prodId, qtyPerHamper] of mergedQtyMap.entries()) {
    const product = productMap.get(prodId);
    if (!product) {
      throw new AppError('One or more selected products could not be found.', 404);
    }
    if (!product.isActive) {
      throw new AppError(`"${product.name}" is currently unavailable.`, 400);
    }

    const totalUnitsRequired = qtyPerHamper * count;
    if (!allowOutOfStockDraft && product.stock < totalUnitsRequired) {
      throw new AppError(
        `Insufficient stock for "${product.name}". Available: ${product.stock} units, required: ${totalUnitsRequired} units.`,
        400
      );
    }

    if (personalization?.includeBranding && !product.customizationAvailable) {
      // Allowed as long as hamper-level branding exists, or inform user clearly; we allow hamper-level branding box/sleeve
    }

    const lineTotalPerHamper = roundCurrency(product.price * qtyPerHamper);
    unitProductSubtotal += lineTotalPerHamper;

    validatedItems.push({
      productId: product._id,
      quantity: qtyPerHamper,
    });

    itemsSnapshot.push({
      productId: product._id,
      productCode: product.productId,
      name: product.name,
      categoryName: product.category?.name || 'Sustainable Gifts',
      material: product.material,
      sustainabilityScore: product.sustainabilityScore,
      image: product.image,
      unitPrice: product.price,
      quantityPerHamper: qtyPerHamper,
      lineTotalPerHamper,
      totalProductUnits: totalUnitsRequired,
      lineTotal: roundCurrency(lineTotalPerHamper * count),
    });
  }

  unitProductSubtotal = roundCurrency(unitProductSubtotal);
  const subtotal = roundCurrency(unitProductSubtotal * count);

  const messageChargeUnit = personalization?.includeMessageCard
    ? PERSONALIZATION_MESSAGE_CHARGE_PER_HAMPER
    : 0;
  const brandingChargeUnit = personalization?.includeBranding
    ? PERSONALIZATION_BRANDING_CHARGE_PER_HAMPER
    : 0;
  const personalizationUnit = messageChargeUnit + brandingChargeUnit;
  const personalizationCharge = roundCurrency(personalizationUnit * count);

  const packagingUnit = includeEcoPackaging ? ECO_PACKAGING_CHARGE_PER_HAMPER : 0;
  const packagingCharge = roundCurrency(packagingUnit * count);

  const discountRate = getVolumeDiscountRate(count);
  const discount = roundCurrency(subtotal * discountRate);

  const taxableAmount = Math.max(
    0,
    roundCurrency(subtotal + personalizationCharge + packagingCharge - discount)
  );
  const tax = roundCurrency(taxableAmount * TAX_RATE);
  const total = roundCurrency(taxableAmount + tax);
  const unitHamperPrice = roundCurrency(unitProductSubtotal + personalizationUnit + packagingUnit);

  return {
    validatedItems,
    itemsSnapshot,
    hamperCount: count,
    unitProductSubtotal,
    unitHamperPrice,
    subtotal,
    personalizationCharge,
    packagingCharge,
    discountRate,
    discount,
    taxRate: TAX_RATE,
    tax,
    total,
  };
};

module.exports = {
  calculateHamperPricing,
  PERSONALIZATION_MESSAGE_CHARGE_PER_HAMPER,
  PERSONALIZATION_BRANDING_CHARGE_PER_HAMPER,
  ECO_PACKAGING_CHARGE_PER_HAMPER,
  TAX_RATE,
  getVolumeDiscountRate,
};
