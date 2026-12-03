const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Hamper = require('../models/Hamper');
const Quotation = require('../models/Quotation');
const Order = require('../models/Order');
const { ensureSeedProductImage } = require('./generateProductImages');

const CATEGORIES = [
  {
    name: 'Eco-friendly Drinkware',
    description: 'Reusable bamboo, recycled steel, and borosilicate bottles, tumblers, and mugs.',
  },
  {
    name: 'Sustainable Stationery',
    description: 'Recycled paper notebooks, cork planners, seed pens, and plastic-free desk kits.',
  },
  {
    name: 'Reusable Bags',
    description: 'Organic cotton totes, jute conference bags, and recycled RPET laptop sleeves.',
  },
  {
    name: 'Green Gifts',
    description: 'Indoor desk planters, seed paper kits, terrariums, and grow-your-own herb sets.',
  },
  {
    name: 'Organic Wellness',
    description: 'Artisanal herbal teas, soy-wax aromatherapy candles, and botanical self-care sets.',
  },
  {
    name: 'Sustainable Lifestyle',
    description: 'Bamboo wireless chargers, wheat-straw organizers, and reusable travel essentials.',
  },
  {
    name: 'Corporate Gift Sets',
    description: 'Pre-curated zero-plastic executive boxes tailored for onboarding and celebrations.',
  },
];

const PRODUCTS_DATA = [
  // 1. Eco-friendly Drinkware (6)
  {
    productId: 'ECO-101',
    name: 'Bamboo-Clad Vacuum Flask (500 ml)',
    description: 'Double-wall food-grade stainless steel flask wrapped in sustainably harvested Moso bamboo. Keeps beverages hot for 12 hours and cold for 24 hours.',
    category: 'Eco-friendly Drinkware',
    price: 540,
    material: '304 Stainless Steel & Moso Bamboo',
    sustainabilityScore: 92,
    sustainabilityDetails: 'BPA-free, zero single-use plastic, laser-engravable bamboo exterior.',
    stock: 420,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Corporate Events', 'Client Gifting'],
    popularityCount: 84,
  },
  {
    productId: 'ECO-102',
    name: 'Recycled Steel Insulated Travel Tumbler',
    description: 'Matte-coated 380 ml commuter tumbler crafted from 85% post-consumer recycled stainless steel with spill-resistant lid.',
    category: 'Eco-friendly Drinkware',
    price: 460,
    material: 'Recycled Stainless Steel',
    sustainabilityScore: 89,
    sustainabilityDetails: 'Eliminates disposable coffee cups; recyclable metallic body.',
    stock: 360,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Employee Appreciation', 'Corporate Events'],
    popularityCount: 68,
  },
  {
    productId: 'ECO-103',
    name: 'Cork-Base Ceramic Desk Mug (320 ml)',
    description: 'Hand-glazed stoneware ceramic mug featuring an integrated shock-absorbing natural cork coaster base.',
    category: 'Eco-friendly Drinkware',
    price: 340,
    material: 'Stoneware Ceramic & Natural Cork',
    sustainabilityScore: 86,
    sustainabilityDetails: 'Lead-free glaze with biodegradable Portuguese cork base.',
    stock: 500,
    customizationAvailable: true,
    occasions: ['Employee Appreciation', 'Employee Welcome Kit', 'Festivals'],
    popularityCount: 91,
  },
  {
    productId: 'ECO-104',
    name: 'Borosilicate Glass Infuser Bottle',
    description: 'Lightweight heat-resistant glass bottle with detachable stainless tea infuser and organic linen protective sleeve.',
    category: 'Eco-friendly Drinkware',
    price: 590,
    material: 'Borosilicate Glass & Organic Linen',
    sustainabilityScore: 90,
    sustainabilityDetails: '100% recyclable glass paired with unbleached linen wrap.',
    stock: 210,
    customizationAvailable: true,
    occasions: ['Client Gifting', 'Annual Celebrations', 'Organic Wellness'],
    popularityCount: 44,
  },
  {
    productId: 'ECO-105',
    name: 'Pure Hammered Copper Hydration Bottle',
    description: 'Traditional artisan-crafted 750 ml copper water bottle finished with a food-safe exterior lacquer.',
    category: 'Eco-friendly Drinkware',
    price: 780,
    material: 'Pure Food-Grade Copper',
    sustainabilityScore: 94,
    sustainabilityDetails: 'Infinitely recyclable pure metal supporting local metalcraft artisans.',
    stock: 15, // Low stock example
    customizationAvailable: true,
    occasions: ['Festivals', 'Client Gifting', 'Annual Celebrations'],
    popularityCount: 73,
  },
  {
    productId: 'ECO-106',
    name: 'Rice-Husk Composite Espresso Cup Duo',
    description: 'Set of two lightweight, durable espresso cups molded from agricultural rice-husk byproduct.',
    category: 'Eco-friendly Drinkware',
    price: 310,
    material: 'Upcycled Rice Husk Bio-Composite',
    sustainabilityScore: 91,
    sustainabilityDetails: 'Upcycles agricultural waste and reduces landfill burning.',
    stock: 320,
    customizationAvailable: false,
    occasions: ['Corporate Events', 'Employee Appreciation'],
    popularityCount: 36,
  },

  // 2. Sustainable Stationery (6)
  {
    productId: 'ECO-201',
    name: 'Cork Hardcover Executive A5 Notebook',
    description: '192-page ruled A5 journal bound in natural renewable cork with 100% post-consumer recycled ivory paper.',
    category: 'Sustainable Stationery',
    price: 290,
    material: 'Natural Cork & Recycled Paper',
    sustainabilityScore: 95,
    sustainabilityDetails: 'FSC-aligned recycled paper printed with soy-based ink.',
    stock: 640,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Corporate Events', 'Client Gifting'],
    popularityCount: 112,
  },
  {
    productId: 'ECO-202',
    name: 'Plantable Seed Paper Notebook & Pen Set',
    description: 'Spiral notebook made from cotton-rag paper paired with three biodegradable kraft pens embedded with basil and marigold seeds.',
    category: 'Sustainable Stationery',
    price: 220,
    material: 'Seed-Embedded Cotton Paper & Kraft',
    sustainabilityScore: 97,
    sustainabilityDetails: 'Zero wood pulp used; covers and pen ends sprout into plants.',
    stock: 720,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Employee Welcome Kit', 'Other'],
    popularityCount: 95,
  },
  {
    productId: 'ECO-203',
    name: 'Recycled Denim & Kraft Desk Organizer',
    description: 'Structured pen and card caddy stitched from upcycled denim offcuts and heavy recycled kraft board.',
    category: 'Sustainable Stationery',
    price: 380,
    material: 'Upcycled Denim & Recycled Kraft',
    sustainabilityScore: 88,
    sustainabilityDetails: 'Diverts textile mill waste from landfills.',
    stock: 260,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Employee Appreciation'],
    popularityCount: 41,
  },
  {
    productId: 'ECO-204',
    name: 'Bamboo Ballpoint & Rollerball Pen Duo',
    description: 'Weighted executive pen pair crafted from natural bamboo barrels and recycled brass clips in a kraft presentation box.',
    category: 'Sustainable Stationery',
    price: 250,
    material: 'Natural Bamboo & Recycled Brass',
    sustainabilityScore: 91,
    sustainabilityDetails: 'Refillable ink cartridges extend product lifecycle.',
    stock: 540,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Client Gifting', 'Employee Welcome Kit'],
    popularityCount: 79,
  },
  {
    productId: 'ECO-205',
    name: 'Stone-Paper Waterproof Field Journal',
    description: 'Tear-resistant, tree-free pocket notebook produced from crushed limestone mineral powder without water or bleach.',
    category: 'Sustainable Stationery',
    price: 330,
    material: 'Mineral Stone Paper',
    sustainabilityScore: 85,
    sustainabilityDetails: 'Tree-free manufacturing using zero water and zero chlorine.',
    stock: 190,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Employee Appreciation'],
    popularityCount: 29,
  },
  {
    productId: 'ECO-206',
    name: 'Plantable Weekly Desk Calendar',
    description: 'Twelve perforated seed-paper monthly sheets mounted on a reclaimed pinewood easel stand.',
    category: 'Sustainable Stationery',
    price: 260,
    material: 'Reclaimed Pine & Seed Paper',
    sustainabilityScore: 96,
    sustainabilityDetails: 'Each finished month can be planted directly in soil.',
    stock: 410,
    customizationAvailable: true,
    occasions: ['Annual Celebrations', 'Festivals', 'Client Gifting'],
    popularityCount: 53,
  },

  // 3. Reusable Bags (6)
  {
    productId: 'ECO-301',
    name: 'Organic Fair-Trade Canvas Conference Tote',
    description: 'Heavyweight 12 oz unbleached organic cotton tote with wide gusset, inner pocket, and reinforced shoulder straps.',
    category: 'Reusable Bags',
    price: 240,
    material: '100% GOTS-Aligned Organic Cotton',
    sustainabilityScore: 93,
    sustainabilityDetails: 'Unbleached natural weave printed with water-based inks.',
    stock: 800,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Employee Welcome Kit', 'Other'],
    popularityCount: 108,
  },
  {
    productId: 'ECO-302',
    name: 'RPET Recycled Laptop Sleeve (15-inch)',
    description: 'Padded protective laptop sleeve woven from 9 recycled plastic bottles with water-repellent finish and accessory pocket.',
    category: 'Reusable Bags',
    price: 680,
    material: '100% Recycled PET Fabric',
    sustainabilityScore: 87,
    sustainabilityDetails: 'Upcycles post-consumer PET bottles into durable workwear.',
    stock: 280,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Employee Appreciation', 'Client Gifting'],
    popularityCount: 77,
  },
  {
    productId: 'ECO-303',
    name: 'Handwoven Jute & Vegan Leather Messenger Bag',
    description: 'Structured corporate document and laptop satchel combining natural golden jute with cork-based vegan trim.',
    category: 'Reusable Bags',
    price: 890,
    material: 'Natural Jute & Cork Trim',
    sustainabilityScore: 90,
    sustainabilityDetails: 'Biodegradable jute fiber crafted without synthetic PVC.',
    stock: 165,
    customizationAvailable: true,
    occasions: ['Client Gifting', 'Annual Celebrations', 'Corporate Events'],
    popularityCount: 52,
  },
  {
    productId: 'ECO-304',
    name: 'Foldable Ripstop Recycled Shopping Pouch',
    description: 'Compact pocket-sized grocery tote made from recycled nylon offcuts that folds into its own drawstring pouch.',
    category: 'Reusable Bags',
    price: 160,
    material: 'Recycled Ripstop Fabric',
    sustainabilityScore: 86,
    sustainabilityDetails: 'Replaces hundreds of single-use retail bags per year.',
    stock: 620,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Other'],
    popularityCount: 49,
  },
  {
    productId: 'ECO-305',
    name: 'Hemp Canvas Commuter Backpack (18L)',
    description: 'Breathable Himalayan hemp backpack featuring a padded 15-inch laptop bay and brass hardware.',
    category: 'Reusable Bags',
    price: 1450,
    material: 'Natural Hemp Canvas & Cotton Lining',
    sustainabilityScore: 94,
    sustainabilityDetails: 'Carbon-negative hemp crop requiring minimal irrigation.',
    stock: 12, // Low stock example
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Employee Appreciation', 'Annual Celebrations'],
    popularityCount: 64,
  },
  {
    productId: 'ECO-306',
    name: 'Insulated Jute Lunch Tote',
    description: 'Thermal-lined lunch carrier with natural jute exterior and leak-proof easy-wipe inner lining.',
    category: 'Reusable Bags',
    price: 320,
    material: 'Natural Jute & Cotton',
    sustainabilityScore: 84,
    sustainabilityDetails: 'Encourages zero-waste home-packed lunches.',
    stock: 340,
    customizationAvailable: true,
    occasions: ['Employee Appreciation', 'Employee Welcome Kit'],
    popularityCount: 38,
  },

  // 4. Green Gifts (6)
  {
    productId: 'ECO-401',
    name: 'Self-Watering Terracotta Desk Planter',
    description: 'Breathable terracotta pot paired with a recycled glass reservoir and organic coco-coir pellet for indoor greens.',
    category: 'Green Gifts',
    price: 420,
    material: 'Natural Terracotta & Recycled Glass',
    sustainabilityScore: 95,
    sustainabilityDetails: 'Peat-free coco-coir medium and handmade clay pottery.',
    stock: 310,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Festivals', 'Client Gifting'],
    popularityCount: 88,
  },
  {
    productId: 'ECO-402',
    name: 'Culinary Herb Grow Kit (Basil, Mint, Coriander)',
    description: 'Three biodegradable coir pots with heirloom non-GMO herb seeds, wooden plant markers, and compost discs.',
    category: 'Green Gifts',
    price: 310,
    material: 'Coco-Coir Pots & Heirloom Seeds',
    sustainabilityScore: 98,
    sustainabilityDetails: '100% plastic-free, biodegradable home gardening experience.',
    stock: 480,
    customizationAvailable: true,
    occasions: ['Festivals', 'Employee Appreciation', 'Corporate Events'],
    popularityCount: 74,
  },
  {
    productId: 'ECO-403',
    name: 'Air-Purifying Jade Plant in Bamboo Pot',
    description: 'Live hardy indoor succulent potted in a treated bamboo cylinder with care card printed on seed paper.',
    category: 'Green Gifts',
    price: 390,
    material: 'Live Plant & Treated Bamboo',
    sustainabilityScore: 96,
    sustainabilityDetails: 'Improves workspace air quality with zero plastic nursery pots.',
    stock: 220,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Annual Celebrations', 'Festivals'],
    popularityCount: 61,
  },
  {
    productId: 'ECO-404',
    name: 'DIY Glass Jar Moss Terrarium Kit',
    description: 'Upcycled clear glass jar with river pebbles, activated charcoal, organic soil, and preserved moss accents.',
    category: 'Green Gifts',
    price: 620,
    material: 'Upcycled Glass & Natural Minerals',
    sustainabilityScore: 90,
    sustainabilityDetails: 'Low-maintenance desktop ecosystem crafted from reclaimed glass.',
    stock: 150,
    customizationAvailable: false,
    occasions: ['Client Gifting', 'Annual Celebrations'],
    popularityCount: 33,
  },
  {
    productId: 'ECO-405',
    name: 'Wildflower Seed Bomb Gift Tube (Set of 10)',
    description: 'Ten nutrient-rich clay and compost seed balls packed in a reusable kraft cylinder for urban greening.',
    category: 'Green Gifts',
    price: 210,
    material: 'Clay, Compost & Native Pollinator Seeds',
    sustainabilityScore: 98,
    sustainabilityDetails: 'Supports local biodiversity and pollinators.',
    stock: 600,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Festivals', 'Other'],
    popularityCount: 69,
  },
  {
    productId: 'ECO-406',
    name: 'Reclaimed Wood Desk Succulent Trio',
    description: 'Compact reclaimed teak tray holding three mini terracotta planters with low-water indoor succulents.',
    category: 'Green Gifts',
    price: 560,
    material: 'Reclaimed Teak Wood & Terracotta',
    sustainabilityScore: 93,
    sustainabilityDetails: 'Crafted from salvaged architectural timber.',
    stock: 18, // Low stock example
    customizationAvailable: true,
    occasions: ['Client Gifting', 'Employee Appreciation'],
    popularityCount: 45,
  },

  // 5. Organic Wellness (6)
  {
    productId: 'ECO-501',
    name: 'Himalayan Chamomile & Tulsi Tea Tin',
    description: 'Loose-leaf organic herbal infusion packed in a reusable double-lid matte tin with brass tea infuser spoon.',
    category: 'Organic Wellness',
    price: 440,
    material: 'Organic Botanicals & Reusable Tin',
    sustainabilityScore: 92,
    sustainabilityDetails: 'Sustainably harvested small-farm tea with zero plastic tea bags.',
    stock: 380,
    customizationAvailable: true,
    occasions: ['Festivals', 'Client Gifting', 'Employee Appreciation'],
    popularityCount: 82,
  },
  {
    productId: 'ECO-502',
    name: 'Eucalyptus & Cedarwood Soy Wax Candle',
    description: 'Hand-poured 180g pure soy wax candle with lead-free cotton wick inside an amber recycled glass apothecary jar.',
    category: 'Organic Wellness',
    price: 390,
    material: '100% Soy Wax & Recycled Amber Glass',
    sustainabilityScore: 91,
    sustainabilityDetails: 'Clean paraffin-free burn scented solely with essential oils.',
    stock: 410,
    customizationAvailable: true,
    occasions: ['Festivals', 'Annual Celebrations', 'Client Gifting'],
    popularityCount: 89,
  },
  {
    productId: 'ECO-503',
    name: 'Artisanal Raw Forest Honey Duo',
    description: 'Two 150g glass jars of ethically harvested multiflora and eucalyptus forest honey with wooden dipper.',
    category: 'Organic Wellness',
    price: 480,
    material: 'Glass Jars & Natural Wood Dipper',
    sustainabilityScore: 90,
    sustainabilityDetails: 'Supports forest-edge beekeeping communities.',
    stock: 290,
    customizationAvailable: true,
    occasions: ['Festivals', 'Client Gifting', 'Annual Celebrations'],
    popularityCount: 57,
  },
  {
    productId: 'ECO-504',
    name: 'Cold-Pressed Botanical Soap Bar Trio',
    description: 'Three handmade vegan bath bars (Vetiver, Lemongrass, Oatmeal) wrapped in compostable Lokta paper.',
    category: 'Organic Wellness',
    price: 340,
    material: 'Plant Oils & Compostable Paper',
    sustainabilityScore: 95,
    sustainabilityDetails: 'Palm-oil-free, sulfate-free, and zero plastic wrapping.',
    stock: 450,
    customizationAvailable: true,
    occasions: ['Festivals', 'Employee Appreciation', 'Other'],
    popularityCount: 62,
  },
  {
    productId: 'ECO-505',
    name: 'Roasted Millet & Trail Mix Wellness Jar',
    description: 'Wholesome spiced foxtail millet, almonds, pumpkin seeds, and dried cranberries in a reusable glass jar.',
    category: 'Organic Wellness',
    price: 320,
    material: 'Glass Jar & Metal Seal Lid',
    sustainabilityScore: 88,
    sustainabilityDetails: 'Climate-resilient millet grains sourced directly from growers.',
    stock: 520,
    customizationAvailable: true,
    occasions: ['Employee Appreciation', 'Festivals', 'Corporate Events'],
    popularityCount: 71,
  },
  {
    productId: 'ECO-506',
    name: 'Lavender & Flaxseed Relaxation Eye Pillow',
    description: 'Organic cotton removable cover filled with soothing flaxseed and dried lavender buds for screen-break relief.',
    category: 'Organic Wellness',
    price: 360,
    material: 'Organic Cotton, Flaxseed & Lavender',
    sustainabilityScore: 94,
    sustainabilityDetails: 'Natural dye textile and biodegradable botanical filling.',
    stock: 240,
    customizationAvailable: false,
    occasions: ['Employee Appreciation', 'Annual Celebrations'],
    popularityCount: 40,
  },

  // 6. Sustainable Lifestyle (6)
  {
    productId: 'ECO-601',
    name: 'Bamboo 15W Wireless Desk Charger',
    description: 'Sleek Qi-compatible fast wireless charging pad housed in FSC-aligned bamboo with braided recycled cable.',
    category: 'Sustainable Lifestyle',
    price: 790,
    material: 'Natural Bamboo & Recycled Braided Cord',
    sustainabilityScore: 82,
    sustainabilityDetails: 'Replaces virgin ABS plastic casing with renewable bamboo.',
    stock: 270,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Client Gifting', 'Corporate Events'],
    popularityCount: 97,
  },
  {
    productId: 'ECO-602',
    name: 'Bamboo Acoustic Phone Amplifier & Dock',
    description: 'Electricity-free passive sound amplifier and desk phone stand carved from solid seasoned bamboo.',
    category: 'Sustainable Lifestyle',
    price: 350,
    material: 'Solid Seasoned Bamboo',
    sustainabilityScore: 96,
    sustainabilityDetails: 'Zero electronics, zero batteries, handcrafted finish.',
    stock: 330,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Corporate Events'],
    popularityCount: 55,
  },
  {
    productId: 'ECO-603',
    name: 'Wheat-Straw Cutlery & Straw Travel Kit',
    description: 'Reusable spoon, fork, chopsticks, and stainless straw inside a lightweight wheat-straw bio-polymer case.',
    category: 'Sustainable Lifestyle',
    price: 190,
    material: 'Wheat-Straw Composite & Steel',
    sustainabilityScore: 89,
    sustainabilityDetails: 'Eliminates single-use takeout cutlery during travel.',
    stock: 680,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Employee Welcome Kit', 'Other'],
    popularityCount: 66,
  },
  {
    productId: 'ECO-604',
    name: 'Cork & Felt Modular Desk Mat',
    description: 'Generous 70x30 cm dual-sided workstation pad combining soft recycled PET felt with warm Portuguese cork.',
    category: 'Sustainable Lifestyle',
    price: 640,
    material: 'Natural Cork & Recycled PET Felt',
    sustainabilityScore: 87,
    sustainabilityDetails: 'PVC-free ergonomic surface for hybrid home offices.',
    stock: 215,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Employee Appreciation'],
    popularityCount: 58,
  },
  {
    productId: 'ECO-605',
    name: 'Solar-Powered Pocket Power Bank (8000 mAh)',
    description: 'Compact emergency charger featuring solar trickle-charge panel and bamboo outer housing.',
    category: 'Sustainable Lifestyle',
    price: 1180,
    material: 'Bamboo Housing & Solar Cell',
    sustainabilityScore: 80,
    sustainabilityDetails: 'Supports renewable solar top-ups on business travel.',
    stock: 140,
    customizationAvailable: true,
    occasions: ['Client Gifting', 'Annual Celebrations'],
    popularityCount: 47,
  },
  {
    productId: 'ECO-606',
    name: 'Recycled Cotton Turkish Travel Towel',
    description: 'Quick-dry, lightweight woven throw and travel towel loomed from 70% recycled cotton yarn.',
    category: 'Sustainable Lifestyle',
    price: 520,
    material: 'Recycled Cotton Yarn',
    sustainabilityScore: 88,
    sustainabilityDetails: 'Saves water by repurposing pre-dyed cotton fibers.',
    stock: 195,
    customizationAvailable: false,
    occasions: ['Annual Celebrations', 'Festivals'],
    popularityCount: 31,
  },

  // 7. Corporate Gift Sets (6)
  {
    productId: 'ECO-701',
    name: 'Zero-Waste Executive Onboarding Box',
    description: 'Curated welcome trio including bamboo flask, cork A5 notebook, bamboo pen, and organic cotton tote in a kraft box.',
    category: 'Corporate Gift Sets',
    price: 1290,
    material: 'Bamboo, Cork, Recycled Paper & Cotton',
    sustainabilityScore: 93,
    sustainabilityDetails: '100% plastic-free packaging with soy-ink welcome sleeve.',
    stock: 250,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Corporate Events'],
    popularityCount: 118,
  },
  {
    productId: 'ECO-702',
    name: 'Green Desk Productivity Suite',
    description: 'Includes bamboo wireless charger, cork desk mug, plantable weekly calendar, and terracotta planter.',
    category: 'Corporate Gift Sets',
    price: 1650,
    material: 'Bamboo, Cork, Ceramic & Terracotta',
    sustainabilityScore: 89,
    sustainabilityDetails: 'Designed for sustainable hybrid workspaces.',
    stock: 180,
    customizationAvailable: true,
    occasions: ['Employee Appreciation', 'Annual Celebrations', 'Client Gifting'],
    popularityCount: 86,
  },
  {
    productId: 'ECO-703',
    name: 'Festive Artisanal Wellness Hamper',
    description: 'Premium festive box with Himalayan herbal tea tin, eucalyptus soy candle, forest honey jar, and spiced millet jar.',
    category: 'Corporate Gift Sets',
    price: 1520,
    material: 'Glass, Tin, Botanicals & Soy Wax',
    sustainabilityScore: 92,
    sustainabilityDetails: 'Zero refined plastic; supports local rural artisans.',
    stock: 230,
    customizationAvailable: true,
    occasions: ['Festivals', 'Client Gifting', 'Annual Celebrations'],
    popularityCount: 104,
  },
  {
    productId: 'ECO-704',
    name: 'Eco-Commuter Essentials Bundle',
    description: 'RPET 15-inch laptop sleeve paired with recycled steel insulated tumbler and wheat-straw cutlery pouch.',
    category: 'Corporate Gift Sets',
    price: 1240,
    material: 'RPET Fabric, Recycled Steel & Wheat Straw',
    sustainabilityScore: 88,
    sustainabilityDetails: 'Practical everyday kit reducing single-use commuter waste.',
    stock: 210,
    customizationAvailable: true,
    occasions: ['Employee Welcome Kit', 'Employee Appreciation'],
    popularityCount: 72,
  },
  {
    productId: 'ECO-705',
    name: 'Conscious Conference Delegate Kit',
    description: 'Organic cotton tote, seed paper notebook, bamboo pen, and wildflower seed tube designed for large summits.',
    category: 'Corporate Gift Sets',
    price: 690,
    material: 'Organic Cotton, Seed Paper & Bamboo',
    sustainabilityScore: 96,
    sustainabilityDetails: 'Ultra-light carbon footprint for high-volume events.',
    stock: 500,
    customizationAvailable: true,
    occasions: ['Corporate Events', 'Other'],
    popularityCount: 93,
  },
  {
    productId: 'ECO-706',
    name: 'Leadership Reserve Heritage Crate',
    description: 'Handcrafted reclaimed-wood crate featuring hammered copper bottle, jute-cork satchel, and gourmet tea & honey set.',
    category: 'Corporate Gift Sets',
    price: 2350,
    material: 'Copper, Jute, Cork & Reclaimed Wood',
    sustainabilityScore: 92,
    sustainabilityDetails: 'Heirloom-grade sustainable materials for VIP client gifting.',
    stock: 14, // Low stock example
    customizationAvailable: true,
    occasions: ['Client Gifting', 'Annual Celebrations', 'Festivals'],
    popularityCount: 59,
  },
];

const runSeed = async () => {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || 'EcoGift Administrator';
  const sampleUserEmail = process.env.SEED_SAMPLE_USER_EMAIL || 'priya.sharma@greenwave.in';
  const sampleUserPassword = process.env.SEED_SAMPLE_USER_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in environment variables before running seed.'
    );
  }
  if (!sampleUserPassword) {
    throw new Error(
      'SEED_SAMPLE_USER_PASSWORD must be set in environment variables before running seed.'
    );
  }

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecogift_ai');
  console.log('Connected to MongoDB for seeding...');

  // 1. Seed Categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      { $set: { description: cat.description, isActive: true } },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.name, doc._id);
  }
  console.log(`Seeded ${categoryMap.size} categories.`);

  // 2. Seed Products (42 realistic sustainable products)
  const seededProducts = [];
  for (const prod of PRODUCTS_DATA) {
    const imageUrl = await ensureSeedProductImage(prod.productId, prod.category, prod.name);
    const doc = await Product.findOneAndUpdate(
      { productId: prod.productId },
      {
        $set: {
          name: prod.name,
          description: prod.description,
          category: categoryMap.get(prod.category),
          price: prod.price,
          image: imageUrl,
          material: prod.material,
          sustainabilityScore: prod.sustainabilityScore,
          sustainabilityDetails: prod.sustainabilityDetails,
          stock: prod.stock,
          customizationAvailable: prod.customizationAvailable,
          occasions: prod.occasions,
          popularityCount: prod.popularityCount,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    seededProducts.push(doc);
  }
  console.log(`Seeded ${seededProducts.length} sustainable products.`);

  // 3. Seed Admin Account (upsert safely)
  const adminHash = await bcrypt.hash(adminPassword, 12);
  await User.findOneAndUpdate(
    { email: adminEmail.toLowerCase() },
    {
      $set: {
        name: adminName,
        companyName: 'EcoGift AI Operations',
        phone: '+91 98000 10000',
        passwordHash: adminHash,
        role: 'admin',
        accountStatus: 'active',
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Seeded Admin account: ${adminEmail}`);

  // 4. Seed Sample Corporate Customer + Realistic Sample Transaction History
  const userHash = await bcrypt.hash(sampleUserPassword, 12);
  const sampleUser = await User.findOneAndUpdate(
    { email: sampleUserEmail.toLowerCase() },
    {
      $set: {
        name: 'Priya Sharma',
        companyName: 'GreenWave Technologies Pvt Ltd',
        phone: '+91 98201 44510',
        passwordHash: userHash,
        role: 'user',
        accountStatus: 'active',
        recentlyViewedProducts: seededProducts.slice(0, 4).map((p) => p._id),
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Seeded Sample Corporate Customer: ${sampleUserEmail}`);

  // Seed one initial quotation & two sample orders only if none exist yet for sample user
  const existingOrders = await Order.countDocuments({ userId: sampleUser._id });
  if (existingOrders === 0) {
    const flask = seededProducts.find((p) => p.productId === 'ECO-101');
    const notebook = seededProducts.find((p) => p.productId === 'ECO-201');
    const tote = seededProducts.find((p) => p.productId === 'ECO-301');

    const unitProductSubtotal = flask.price + notebook.price + tote.price; // 1070
    const count1 = 50;
    const subtotal1 = unitProductSubtotal * count1; // 53500
    const packaging1 = 60 * count1; // 3000
    const personalization1 = 70 * count1; // 3500
    const discount1 = Math.round(subtotal1 * 0.05 * 100) / 100; // 2675
    const taxable1 = subtotal1 + packaging1 + personalization1 - discount1;
    const tax1 = Math.round(taxable1 * 0.18 * 100) / 100;
    const total1 = Math.round((taxable1 + tax1) * 100) / 100;

    const sampleHamper = await Hamper.create({
      userId: sampleUser._id,
      name: 'Q4 New Joiner Welcome Kit',
      items: [
        { productId: flask._id, quantity: 1 },
        { productId: notebook._id, quantity: 1 },
        { productId: tote._id, quantity: 1 },
      ],
      hamperCount: count1,
      occasion: 'Employee Welcome Kit',
      budget: 1400,
      personalization: {
        includeMessageCard: true,
        message: 'Welcome to GreenWave Technologies! Together toward a greener future.',
        includeBranding: true,
        brandingNotes: 'Laser-engrave company emblem on bamboo flask & cork cover.',
      },
      includeEcoPackaging: true,
      unitSubtotal: unitProductSubtotal,
      totalPrice: total1,
      status: 'ordered',
    });

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 15);

    const sampleQuote = await Quotation.create({
      quotationNumber: 'QT-20261120-A4F1',
      userId: sampleUser._id,
      hamperId: sampleHamper._id,
      occasion: 'Employee Welcome Kit',
      recipientCount: count1,
      customerSnapshot: {
        name: sampleUser.name,
        companyName: sampleUser.companyName,
        email: sampleUser.email,
        phone: sampleUser.phone,
      },
      itemsSnapshot: [flask, notebook, tote].map((p) => ({
        productId: p._id,
        productCode: p.productId,
        name: p.name,
        categoryName: 'Sustainable Kit',
        material: p.material,
        sustainabilityScore: p.sustainabilityScore,
        image: p.image,
        unitPrice: p.price,
        quantityPerHamper: 1,
        lineTotalPerHamper: p.price,
      })),
      personalizationSnapshot: {
        includeMessageCard: true,
        message: 'Welcome to GreenWave Technologies!',
        includeBranding: true,
        brandingNotes: 'Laser-engrave emblem',
        includeEcoPackaging: true,
      },
      unitHamperPrice: unitProductSubtotal + 130,
      subtotal: subtotal1,
      personalizationCharge: personalization1,
      packagingCharge: packaging1,
      discount: discount1,
      tax: tax1,
      total: total1,
      status: 'Converted',
      validUntil,
    });

    const deliveryDate1 = new Date();
    deliveryDate1.setDate(deliveryDate1.getDate() + 14);

    await Order.create({
      orderNumber: 'ORD-20261122-9C12',
      userId: sampleUser._id,
      quotationId: sampleQuote._id,
      hamperId: sampleHamper._id,
      companyName: sampleUser.companyName,
      contactPerson: sampleUser.name,
      phone: sampleUser.phone,
      email: sampleUser.email,
      occasion: 'Employee Welcome Kit',
      itemsSnapshot: [flask, notebook, tote].map((p) => ({
        productId: p._id,
        productCode: p.productId,
        name: p.name,
        categoryName: 'Sustainable Kit',
        material: p.material,
        sustainabilityScore: p.sustainabilityScore,
        image: p.image,
        unitPrice: p.price,
        quantityPerHamper: 1,
        totalProductUnits: count1,
        lineTotal: p.price * count1,
      })),
      deliveryAddress: {
        street: '42 Outer Ring Road, EcoSpace Business Park',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560103',
        country: 'India',
      },
      quantity: count1,
      requestedDeliveryDate: deliveryDate1,
      customizationInstructions: 'Include printed welcome sleeve inside recycled kraft box.',
      pricingSnapshot: {
        unitHamperPrice: unitProductSubtotal + 130,
        subtotal: subtotal1,
        personalizationCharge: personalization1,
        packagingCharge: packaging1,
        discount: discount1,
        tax: tax1,
      },
      totalAmount: total1,
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Pending', note: 'Bulk order submitted by customer.' },
        { status: 'Approved', note: 'Approved by operations team.' },
        { status: 'Delivered', note: 'Delivered to Bengaluru campus.' },
      ],
    });

    // Add a second Pending order for immediate Admin review demo
    const tea = seededProducts.find((p) => p.productId === 'ECO-501');
    const candle = seededProducts.find((p) => p.productId === 'ECO-502');
    const count2 = 30;
    const subtotal2 = (tea.price + candle.price) * count2;
    const packaging2 = 60 * count2;
    const tax2 = Math.round((subtotal2 + packaging2) * 0.18 * 100) / 100;
    const total2 = Math.round((subtotal2 + packaging2 + tax2) * 100) / 100;

    const deliveryDate2 = new Date();
    deliveryDate2.setDate(deliveryDate2.getDate() + 18);

    await Order.create({
      orderNumber: 'ORD-20261201-4B88',
      userId: sampleUser._id,
      companyName: sampleUser.companyName,
      contactPerson: sampleUser.name,
      phone: sampleUser.phone,
      email: sampleUser.email,
      occasion: 'Client Gifting',
      itemsSnapshot: [tea, candle].map((p) => ({
        productId: p._id,
        productCode: p.productId,
        name: p.name,
        categoryName: 'Organic Wellness',
        material: p.material,
        sustainabilityScore: p.sustainabilityScore,
        image: p.image,
        unitPrice: p.price,
        quantityPerHamper: 1,
        totalProductUnits: count2,
        lineTotal: p.price * count2,
      })),
      deliveryAddress: {
        street: '18 Bandra Kurla Complex, Tower B',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400051',
        country: 'India',
      },
      quantity: count2,
      requestedDeliveryDate: deliveryDate2,
      customizationInstructions: 'Ribbon wrap in forest green.',
      pricingSnapshot: {
        unitHamperPrice: tea.price + candle.price + 60,
        subtotal: subtotal2,
        personalizationCharge: 0,
        packagingCharge: packaging2,
        discount: 0,
        tax: tax2,
      },
      totalAmount: total2,
      orderStatus: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Bulk order submitted by customer.' }],
    });

    console.log('Seeded initial corporate order & quotation records.');
  }

  await mongoose.disconnect();
  console.log('Database seeding completed successfully.');
};

runSeed().catch((err) => {
  console.error('Seeding error:', err.message);
  process.exit(1);
});
