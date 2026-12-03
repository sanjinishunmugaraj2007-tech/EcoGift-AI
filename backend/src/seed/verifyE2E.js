const path = require('path');
const dotenv = require('dotenv');
const assert = require('assert');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const User = require('../models/User');
const Product = require('../models/Product');
const Hamper = require('../models/Hamper');
const Quotation = require('../models/Quotation');
const Order = require('../models/Order');
const Recommendation = require('../models/Recommendation');

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api`;

const request = async (endpoint, { method = 'GET', token, body } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) {
    const buffer = Buffer.from(await res.arrayBuffer());
    return { status: res.status, headers: res.headers, buffer };
  }

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const run = async () => {
  console.log('Starting EcoGift AI End-to-End API & Database Verification...\n');

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  assert(adminEmail && adminPassword, 'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set.');

  // 1. Admin Login
  const adminLogin = await request('/auth/admin/login', {
    method: 'POST',
    body: { email: adminEmail, password: adminPassword },
  });
  assert.strictEqual(adminLogin.status, 200, `Admin login failed: ${adminLogin.data?.message}`);
  const adminToken = adminLogin.data.token;
  console.log('✓ 1. Admin login verified');

  // 2. Categories fetch
  const catRes = await request('/categories');
  assert.strictEqual(catRes.status, 200);
  assert(catRes.data.data.length >= 7, 'Expected at least 7 seeded categories');
  const firstCategoryId = catRes.data.data[0]._id;
  console.log(`✓ 2. Loaded ${catRes.data.data.length} categories from MongoDB`);

  // 3. Admin creates an unreferenced product AND a product to order
  const uniqueSuffix = Date.now().toString().slice(-5);
  const createdProd = await request('/products', {
    method: 'POST',
    token: adminToken,
    body: {
      productId: `E2E-${uniqueSuffix}`,
      name: 'E2E Test Bamboo Desk Organizer',
      description: 'Verification test product in natural bamboo.',
      category: firstCategoryId,
      price: 450,
      image: '/uploads/seed/eco-101.svg',
      material: 'Natural Bamboo',
      sustainabilityScore: 91,
      sustainabilityDetails: '100% biodegradable bamboo.',
      stock: 40,
      customizationAvailable: true,
      isActive: true,
    },
  });
  assert.strictEqual(createdProd.status, 201, `Create product failed: ${createdProd.data?.message}`);
  const testProduct = createdProd.data.data;

  // Also create an unreferenced product to test hard delete
  const unrefProd = await request('/products', {
    method: 'POST',
    token: adminToken,
    body: {
      productId: `E2E-DEL-${uniqueSuffix}`,
      name: 'E2E Temporary Product',
      description: 'Will be permanently deleted.',
      category: firstCategoryId,
      price: 200,
      image: '/uploads/seed/eco-101.svg',
      material: 'Recycled Kraft',
      sustainabilityScore: 80,
      stock: 10,
      isActive: true,
    },
  });
  assert.strictEqual(unrefProd.status, 201);
  console.log('✓ 3. Admin created test products');

  // 4. Admin edits product & updates stock
  const editedProd = await request(`/products/${testProduct._id}`, {
    method: 'PUT',
    token: adminToken,
    body: { price: 500 },
  });
  assert.strictEqual(editedProd.status, 200);
  assert.strictEqual(editedProd.data.data.price, 500);

  const stockPatch = await request(`/products/${testProduct._id}/stock`, {
    method: 'PATCH',
    token: adminToken,
    body: { stock: 60 },
  });
  assert.strictEqual(stockPatch.status, 200);
  assert.strictEqual(stockPatch.data.data.stock, 60);
  console.log('✓ 4. Admin edited product price and updated stock');

  // 5. User Registration + Duplicate Prevention + User Login
  const testUserEmail = `e2e.user.${uniqueSuffix}@example.com`;
  const testUserPassword = 'TestPassword@123';
  const regRes = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'E2E Corporate Buyer',
      companyName: 'E2E Sustainable Corp',
      email: testUserEmail,
      phone: '+91 99000 11223',
      password: testUserPassword,
      confirmPassword: testUserPassword,
    },
  });
  assert.strictEqual(regRes.status, 201, `Register failed: ${regRes.data?.message}`);

  const dupRegRes = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Duplicate',
      companyName: 'Dup Corp',
      email: testUserEmail,
      phone: '+91 99000 11223',
      password: testUserPassword,
      confirmPassword: testUserPassword,
    },
  });
  assert.strictEqual(dupRegRes.status, 409, 'Duplicate email should return 409');

  const userLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: testUserEmail, password: testUserPassword },
  });
  assert.strictEqual(userLogin.status, 200);
  const userToken = userLogin.data.token;
  console.log('✓ 5. User registration, duplicate email check, and user login verified');

  // 6. Role Restriction Checks
  const unauthAdmin = await request('/admin/dashboard', { token: userToken });
  assert.strictEqual(unauthAdmin.status, 403, 'Customer must receive 403 on admin endpoint');
  const unauthProd = await request('/products', {
    method: 'POST',
    token: userToken,
    body: { name: 'Blocked' },
  });
  assert.strictEqual(unauthProd.status, 403, 'Customer must receive 403 when creating product');
  console.log('✓ 6. Backend role authorization verified (403 enforced)');

  // 7. Customer Search & Filter Catalogue (verify admin-created product appears)
  const searchRes = await request(
    `/products?search=${encodeURIComponent(`E2E-${uniqueSuffix}`)}&minScore=85`,
    { token: userToken }
  );
  assert.strictEqual(searchRes.status, 200);
  assert(
    searchRes.data.data.some((p) => p._id === testProduct._id),
    'Admin-added product must appear in customer catalogue'
  );
  console.log('✓ 7. Customer product search & admin-to-catalogue sync verified');

  // 8. AI / Rule-Based Gift Recommendations
  const recRes = await request('/recommendations', {
    method: 'POST',
    token: userToken,
    body: {
      occasion: 'Employee Welcome Kit',
      budgetPerHamper: 1300,
      recipients: 15,
      preferredCategories: ['Eco-friendly Drinkware', 'Sustainable Stationery'],
      sustainabilityPreference: 85,
      personalizationRequired: true,
      additionalPreferences: 'bamboo flask and notebook',
    },
  });
  assert.strictEqual(recRes.status, 201, `Recommendation failed: ${recRes.data?.message}`);
  assert(recRes.data.data.items.length >= 1, 'Expected at least 1 recommended product');
  console.log(
    `✓ 8. Gift recommendation engine returned ${recRes.data.data.items.length} real DB items (Est. ₹${recRes.data.data.estimatedPrice})`
  );

  // 9. Create & Update Custom Hamper (verify backend pricing calculation)
  const createHamper = await request('/hampers', {
    method: 'POST',
    token: userToken,
    body: {
      name: 'E2E Welcome Kit',
      occasion: 'Employee Welcome Kit',
      hamperCount: 10,
      includeEcoPackaging: true,
      personalization: {
        includeMessageCard: true,
        message: 'Welcome aboard!',
        includeBranding: false,
      },
      items: [{ productId: testProduct._id, quantity: 1 }],
    },
  });
  assert.strictEqual(createHamper.status, 201, `Hamper create failed: ${createHamper.data?.message}`);
  const hamperId = createHamper.data.data._id;

  // Update quantity to 2 per hamper (10 hampers * 2 = 20 units out of 60 stock)
  const updateHamper = await request('/hampers', {
    method: 'POST',
    token: userToken,
    body: {
      hamperId,
      name: 'E2E Welcome Kit Updated',
      occasion: 'Employee Welcome Kit',
      hamperCount: 10,
      includeEcoPackaging: true,
      personalization: {
        includeMessageCard: true,
        message: 'Welcome aboard!',
        includeBranding: false,
      },
      items: [{ productId: testProduct._id, quantity: 2 }],
    },
  });
  assert.strictEqual(updateHamper.status, 200);
  const expectedHamperTotal = updateHamper.data.data.totalPrice;
  console.log(`✓ 9. Custom hamper created & updated (Backend total: ₹${expectedHamperTotal})`);

  // 10. Generate Quotation & Verify Amounts Match Hamper
  const quoteRes = await request('/quotations', {
    method: 'POST',
    token: userToken,
    body: { hamperId, recipientCount: 10 },
  });
  assert.strictEqual(quoteRes.status, 201, `Quotation failed: ${quoteRes.data?.message}`);
  const quotation = quoteRes.data.data;
  assert.strictEqual(
    quotation.total,
    expectedHamperTotal,
    'Quotation total must match authoritative hamper total'
  );
  console.log(`✓ 10. Quotation ${quotation.quotationNumber} generated & matched hamper total`);

  // 11. Download PDF Quotation
  const pdfRes = await request(`/quotations/${quotation._id}/pdf`, { token: userToken });
  assert.strictEqual(pdfRes.status, 200);
  assert(
    pdfRes.buffer.subarray(0, 5).toString('utf8') === '%PDF-',
    'Downloaded file must be a valid PDF stream'
  );
  console.log(`✓ 11. PDF quotation downloaded (${pdfRes.buffer.length} bytes)`);

  // 12. Submit Bulk Order & Verify Stock Deduction
  const futureDate = new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];
  const orderRes = await request('/orders', {
    method: 'POST',
    token: userToken,
    body: {
      quotationId: quotation._id,
      companyName: 'E2E Sustainable Corp',
      contactPerson: 'E2E Buyer',
      phone: '+91 99000 11223',
      email: testUserEmail,
      quantity: 10,
      requestedDeliveryDate: futureDate,
      deliveryAddress: {
        street: '100 Eco Park Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
      customizationInstructions: 'Pack in recycled sleeves',
    },
  });
  assert.strictEqual(orderRes.status, 201, `Order creation failed: ${orderRes.data?.message}`);
  const order = orderRes.data.data;

  const prodAfterOrder = await request(`/products/${testProduct._id}`, { token: adminToken });
  assert.strictEqual(
    prodAfterOrder.data.data.stock,
    40,
    'Stock should drop from 60 to 40 after ordering 10 hampers x 2 units'
  );
  console.log(`✓ 12. Bulk order ${order.orderNumber} created & stock deducted (60 -> 40)`);

  // 13. Stock Overflow Prevention
  const overOrderRes = await request('/orders', {
    method: 'POST',
    token: userToken,
    body: {
      hamperId,
      companyName: 'E2E Sustainable Corp',
      contactPerson: 'E2E Buyer',
      phone: '+91 99000 11223',
      email: testUserEmail,
      quantity: 50, // Needs 100 units, only 40 left
      requestedDeliveryDate: futureDate,
      deliveryAddress: {
        street: '100 Eco Park Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
    },
  });
  assert.strictEqual(overOrderRes.status, 400, 'Ordering above available stock must fail with 400');
  console.log('✓ 13. Stock overflow protection verified');

  // 14. Admin Views Customers, Orders, Approves & Advances Order, Views Analytics
  const adminCustRes = await request('/admin/customers', { token: adminToken });
  assert.strictEqual(adminCustRes.status, 200);
  assert(adminCustRes.data.data.some((c) => c.email === testUserEmail));

  const approveRes = await request(`/admin/orders/${order._id}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { orderStatus: 'Approved', adminNotes: 'Verified stock & artwork.' },
  });
  assert.strictEqual(approveRes.status, 200);
  assert.strictEqual(approveRes.data.data.orderStatus, 'Approved');

  const adminDash = await request('/admin/dashboard', { token: adminToken });
  assert.strictEqual(adminDash.status, 200);
  const adminRep = await request('/admin/reports', { token: adminToken });
  assert.strictEqual(adminRep.status, 200);
  console.log('✓ 14. Admin customer view, order approval, dashboard, and reports verified');

  // 15. Delete Referenced vs Unreferenced Product
  const archiveRes = await request(`/products/${testProduct._id}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.strictEqual(archiveRes.status, 200);
  assert.strictEqual(archiveRes.data.archived, true);

  const hardDelRes = await request(`/products/${unrefProd.data.data._id}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.strictEqual(hardDelRes.status, 200);
  assert.strictEqual(hardDelRes.data.archived, false);
  console.log('✓ 15. Referenced product safely archived & unreferenced product deleted');

  // Cleanup test artifacts from MongoDB so seeded state remains clean
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecogift_ai');
  const testUserDoc = await User.findOne({ email: testUserEmail });
  if (testUserDoc) {
    await Order.deleteMany({ userId: testUserDoc._id });
    await Quotation.deleteMany({ userId: testUserDoc._id });
    await Hamper.deleteMany({ userId: testUserDoc._id });
    await Recommendation.deleteMany({ userId: testUserDoc._id });
    await User.deleteOne({ _id: testUserDoc._id });
  }
  await Product.deleteOne({ _id: testProduct._id });
  await mongoose.disconnect();
  console.log('✓ 16. Cleaned up temporary E2E test records');

  console.log('\nALL E2E VERIFICATION CHECKS PASSED SUCCESSFULLY!');
};

run().catch((err) => {
  console.error('\nE2E Verification Failed:', err);
  process.exit(1);
});
