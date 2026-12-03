const Product = require('../models/Product');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const scoreProduct = (product, requirements) => {
  let score = 0;
  const reasons = [];

  const catName = product.category?.name || '';
  const {
    occasion,
    budgetPerHamper,
    preferredCategories = [],
    sustainabilityPreference = 70,
    personalizationRequired = false,
    additionalPreferences = '',
  } = requirements;

  // Sustainability score match
  if (product.sustainabilityScore >= sustainabilityPreference) {
    score += 25 + Math.round((product.sustainabilityScore - sustainabilityPreference) * 0.4);
    reasons.push(`high sustainability score (${product.sustainabilityScore}/100)`);
  } else {
    score += Math.max(0, Math.round(product.sustainabilityScore * 0.2));
  }

  // Category alignment
  if (
    preferredCategories.length === 0 ||
    preferredCategories.some((c) => c.toLowerCase() === catName.toLowerCase())
  ) {
    score += 30;
    if (preferredCategories.length > 0) {
      reasons.push(`matches your "${catName}" category preference`);
    }
  }

  // Occasion suitability
  if (
    Array.isArray(product.occasions) &&
    product.occasions.some((o) => o.toLowerCase() === occasion.toLowerCase())
  ) {
    score += 20;
    reasons.push(`well-suited for ${occasion}`);
  }

  // Customization availability
  if (personalizationRequired && product.customizationAvailable) {
    score += 18;
    reasons.push('supports custom corporate branding');
  } else if (personalizationRequired && !product.customizationAvailable) {
    score -= 10;
  }

  // Budget fit (prefer products around 15% to 55% of hamper budget so multiple items form a hamper)
  const ratio = product.price / budgetPerHamper;
  if (ratio >= 0.12 && ratio <= 0.55) {
    score += 16;
  } else if (ratio <= 0.85) {
    score += 8;
  }

  // Keyword match from additionalPreferences
  if (additionalPreferences) {
    const keywords = additionalPreferences
      .toLowerCase()
      .split(/[\s,;]+/)
      .filter((w) => w.length >= 3);
    const haystack = `${product.name} ${product.description} ${product.material} ${catName}`.toLowerCase();
    const matched = keywords.filter((kw) => haystack.includes(kw));
    if (matched.length > 0) {
      score += Math.min(20, matched.length * 7);
      reasons.push(`aligns with your request (${matched.slice(0, 2).join(', ')})`);
    }
  }

  // Popularity mild boost
  score += Math.min(8, Math.floor((product.popularityCount || 0) / 10));

  const reasonText =
    reasons.length > 0
      ? `Selected for its ${reasons.slice(0, 3).join(', ')}.`
      : `Crafted from ${product.material} with a ${product.sustainabilityScore}/100 sustainability rating.`;

  return { score, reasonText };
};

const ruleBasedRecommend = (eligibleProducts, requirements) => {
  const { budgetPerHamper, recipients, occasion, preferredCategories = [] } = requirements;

  const scored = eligibleProducts
    .map((product) => {
      const { score, reasonText } = scoreProduct(product, requirements);
      return { product, score, reasonText };
    })
    .sort((a, b) => b.score - a.score);

  const selected = [];
  const usedCategories = new Set();
  let runningTotal = 0;

  // First pass: pick diverse category leaders that fit within budget
  for (const candidate of scored) {
    if (selected.length >= 5) break;
    const price = candidate.product.price;
    const catId = String(candidate.product.category?._id || candidate.product.category);

    if (runningTotal + price <= budgetPerHamper && !usedCategories.has(catId)) {
      selected.push(candidate);
      usedCategories.add(catId);
      runningTotal += price;
    }
  }

  // Second pass: fill remaining budget with top-scoring items if hamper has fewer than 3 items
  for (const candidate of scored) {
    if (selected.length >= 4) break;
    if (selected.some((s) => String(s.product._id) === String(candidate.product._id))) continue;
    if (runningTotal + candidate.product.price <= budgetPerHamper) {
      selected.push(candidate);
      runningTotal += candidate.product.price;
    }
  }

  // If budget was very tight and nothing fit, pick the single lowest-priced eligible product
  if (selected.length === 0 && scored.length > 0) {
    const cheapest = [...scored].sort((a, b) => a.product.price - b.product.price)[0];
    selected.push({
      ...cheapest,
      reasonText: `Closest budget-aligned sustainable option (${cheapest.product.material}) available for ${recipients} recipients.`,
    });
    runningTotal = cheapest.product.price;
  }

  const remainingBudget = Math.max(0, Math.round((budgetPerHamper - runningTotal) * 100) / 100);
  const categorySummary =
    preferredCategories.length > 0 ? preferredCategories.join(', ') : 'multi-category sustainable gifts';

  const summary = `Curated a ${selected.length}-item hamper tailored for ${occasion} (${recipients} recipients) balancing ${categorySummary} within ₹${budgetPerHamper.toLocaleString('en-IN')} per hamper.`;

  return {
    items: selected.map((s) => ({
      product: s.product,
      reason: s.reasonText,
    })),
    estimatedPrice: Math.round(runningTotal * 100) / 100,
    remainingBudget,
    summary,
    engineMode: 'rule',
  };
};

const tryOpenAiRecommend = async (eligibleProducts, requirements) => {
  if (!env.openaiApiKey || eligibleProducts.length === 0) {
    return null;
  }

  const catalogPayload = eligibleProducts.slice(0, 40).map((p) => ({
    id: String(p._id),
    name: p.name,
    category: p.category?.name || 'Gift',
    price: p.price,
    sustainabilityScore: p.sustainabilityScore,
    material: p.material,
    customizationAvailable: p.customizationAvailable,
    occasions: p.occasions,
  }));

  const prompt = [
    'You are a sustainable corporate gifting curator.',
    'Select 2 to 5 products from the provided catalog JSON to form ONE cohesive corporate gift hamper.',
    'STRICT RULES:',
    '1. ONLY choose product IDs present in the catalog JSON.',
    '2. Total price of selected products MUST NOT exceed budgetPerHamper.',
    '3. Return ONLY valid JSON with shape: { "summary": string, "selections": [{ "id": string, "reason": string }] }.',
    `Requirements: ${JSON.stringify(requirements)}`,
    `Catalog: ${JSON.stringify(catalogPayload)}`,
  ].join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: env.openaiModel,
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Respond strictly in JSON.' },
          { role: 'user', content: prompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.selections) || parsed.selections.length === 0) {
      return null;
    }

    // Validate strictly against real MongoDB records & budget
    const productMap = new Map(eligibleProducts.map((p) => [String(p._id), p]));
    const validatedItems = [];
    const seenIds = new Set();
    let total = 0;

    for (const sel of parsed.selections) {
      const id = String(sel.id || '');
      if (!productMap.has(id) || seenIds.has(id)) continue;
      const product = productMap.get(id);
      if (total + product.price > requirements.budgetPerHamper && validatedItems.length > 0) {
        continue;
      }
      seenIds.add(id);
      total += product.price;
      validatedItems.push({
        product,
        reason: String(sel.reason || `Curated for ${requirements.occasion}.`).slice(0, 240),
      });
    }

    if (validatedItems.length === 0) return null;

    return {
      items: validatedItems,
      estimatedPrice: Math.round(total * 100) / 100,
      remainingBudget: Math.max(
        0,
        Math.round((requirements.budgetPerHamper - total) * 100) / 100
      ),
      summary: String(parsed.summary || 'Curated sustainable corporate hamper.').slice(0, 400),
      engineMode: 'ai',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
};

const generateGiftRecommendations = async (requirements) => {
  const { recipients, budgetPerHamper, preferredCategories = [], sustainabilityPreference = 0 } =
    requirements;

  // Fetch active products with sufficient stock for all recipients
  const activeProducts = await Product.find({
    isActive: true,
    stock: { $gte: recipients },
  }).populate('category', 'name isActive');

  let eligible = activeProducts.filter((p) => p.category && p.category.isActive !== false);

  if (eligible.length === 0) {
    // Fallback to active products in stock if bulk quantity exceeds current stock
    eligible = await Product.find({ isActive: true, stock: { $gt: 0 } }).populate(
      'category',
      'name isActive'
    );
    if (eligible.length === 0) {
      throw new AppError(
        'No active products are currently in stock for recommendation.',
        404
      );
    }
  }

  // Filter softly: keep preferred sustainability / category products at top, without failing if strict subset is empty
  const withinBudget = eligible.filter((p) => p.price <= budgetPerHamper);
  const candidatePool = withinBudget.length > 0 ? withinBudget : eligible;

  const preferredPool = candidatePool.filter((p) => {
    const catOk =
      preferredCategories.length === 0 ||
      preferredCategories.some(
        (c) => c.toLowerCase() === (p.category?.name || '').toLowerCase()
      );
    const susOk = p.sustainabilityScore >= sustainabilityPreference;
    return catOk && susOk;
  });

  const finalPool = preferredPool.length >= 2 ? preferredPool : candidatePool;

  // Try LLM service if configured; fall back seamlessly to rule-based engine
  const aiResult = await tryOpenAiRecommend(finalPool, requirements);
  if (aiResult) {
    return aiResult;
  }

  return ruleBasedRecommend(finalPool, requirements);
};

module.exports = {
  generateGiftRecommendations,
};
