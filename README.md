# EcoGift AI — Intelligent Corporate Gifting Platform

**Tagline:** *Thoughtful Gifting. Sustainable Impact.*

EcoGift AI is a full-stack corporate gifting platform that helps organizations discover sustainable products, receive personalized AI-powered hamper recommendations, customize branded bulk hampers, generate downloadable PDF quotations, and track bulk corporate orders.

---

## Key Capabilities

### Public Experience
- Editorial landing page showcasing featured sustainable products, categories, workflow, sustainability highlights, and sample client feedback.
- Interactive public catalogue (`/explore`) with search, category, budget, sustainability score, and sorting filters.
- Dedicated Corporate Customer Login (`/login`), Corporate Registration (`/register`), and separate Administrator Portal Login (`/admin/login`).

### Corporate Customer Dashboard (`/dashboard`)
- **Overview:** Order statistics, recent orders, recently viewed products, and quick actions.
- **Product Catalogue:** Searchable and filterable catalogue backed by live inventory.
- **AI Gift Recommendations:** Requirement analyzer considering occasion, budget per hamper, recipient count, preferred categories, sustainability score, and customization readiness (uses OpenAI when `OPENAI_API_KEY` is configured, with a full rule-based curation engine fallback).
- **Custom Hamper Builder:** Add/remove products, adjust quantities, attach personalized message cards, upload a corporate logo, view live hamper preview and backend-verified pricing (bulk discounts + 18% GST), save drafts, and generate quotations.
- **My Quotations:** Inspect itemized quotations and download executive PDF quotations generated via PDFKit.
- **My Orders:** Place bulk corporate orders with delivery date validation, real-time stock verification, fulfillment timeline tracking, and pending order cancellation.
- **Profile:** Manage corporate contact details.

### Administrator Console (`/admin`)
- **Dashboard & Analytics:** Live counts for products, customers, orders, pending orders, total revenue, low-stock items, monthly trends, and status distribution.
- **Product Management:** Add, edit, enable/disable, upload product images (Cloudinary or local fallback), and safely delete/archive products without breaking historical orders.
- **Category Management:** Create, edit, and delete unused categories.
- **Inventory Management:** Filter low-stock/out-of-stock SKUs and update stock levels.
- **Customer Management:** Search corporate accounts, view customer order & quotation history, and disable/reactivate accounts.
- **Order Management:** Filter orders, inspect details, approve/reject orders (with required reason), and enforce validated status transitions (`Pending -> Approved -> Processing -> Shipped -> Delivered`).
- **Quotation Management:** Track and review customer quotations and download PDFs.
- **Reports & Analytics:** Category-wise sales, top-selling products, customer spend rankings, and monthly revenue breakdowns.

---

## Project Structure

```
isai/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment, MongoDB, Cloudinary config
│   │   ├── controllers/     # Route handlers by domain
│   │   ├── middleware/      # JWT auth, role guards, rate limits, sanitization, Multer upload, error handler
│   │   ├── models/          # Mongoose schemas (User, Category, Product, Hamper, Quotation, Order, Recommendation)
│   │   ├── routes/          # Modular REST API routers
│   │   ├── seed/            # Database seed script (42 products) & E2E verification script
│   │   ├── services/        # Pricing, stock transactions, AI recommendations, PDFKit, image uploads
│   │   ├── utils/           # AppError, validators, sanitizers
│   │   └── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client with auth interceptors
│   │   ├── components/      # Reusable UI, layout shells, modals, product cards
│   │   ├── context/         # AuthContext, HamperContext, ToastContext
│   │   ├── pages/           # Public, Customer Dashboard, and Admin Console pages
│   │   └── utils/           # Currency, date, stock, and asset helpers
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with Node v26)
- **MongoDB** (MongoDB Atlas URI or local MongoDB Community Server)

---

## Installation & Setup

### 1. Configure Backend Environment

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and provide your values:
- `MONGODB_URI`: Your MongoDB Atlas or local connection string (e.g., `mongodb://127.0.0.1:27017/ecogift_ai`).
- `JWT_SECRET`: A strong random secret string.
- `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`: Credentials for the initial seeded administrator account.
- `SEED_SAMPLE_USER_EMAIL` & `SEED_SAMPLE_USER_PASSWORD`: Credentials for the sample corporate customer account.
- *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Enables cloud image hosting; if omitted, uploaded images are stored safely in `backend/uploads/`.
- *(Optional)* `OPENAI_API_KEY`: Enables LLM-assisted gift curation; if omitted, the deterministic rule-based curation engine runs automatically.

### 2. Seed the Database (42 Sustainable Products, 7 Categories, Admin & Sample Customer)

```bash
cd backend
npm run seed
```

### 3. Start the Backend Server

```bash
cd backend
npm run dev
```
The API server starts on `http://localhost:5000`.

### 4. Configure & Start the Frontend

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The React application starts on `http://localhost:5173`.

---

## Testing & Verification

### Automated End-to-End API & Database Verification

With MongoDB seeded and the backend server running (`npm start` or `npm run dev` in `backend/`):

```bash
cd backend
npm run test:e2e
```

This runs `src/seed/verifyE2E.js` against the live backend and MongoDB instance, verifying:
- Admin login, product creation/editing, stock updates, customer listing, order approval, analytics/reports, and safe product archiving vs deletion.
- Customer registration, duplicate email prevention, role restriction enforcement (403 on admin endpoints), catalogue search, AI gift recommendations, hamper builder pricing, quotation creation, PDF binary download, bulk order placement, and atomic stock deduction.

### Frontend Production Build Check

```bash
cd frontend
npm run build
```
