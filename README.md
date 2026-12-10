# ShopEZ: One-Stop Shop for Online Purchases

ShopEZ is a modern e-commerce platform designed to deliver a seamless and enjoyable online shopping experience. Built with a user-friendly interface and an extensive product catalog, ShopEZ makes it simple for customers to discover, compare, and purchase products with confidence.

The platform provides detailed product descriptions, authentic customer reviews, and real-time discounts to help users make informed buying decisions. A secure and streamlined checkout process ensures safe transactions, while instant order confirmations keep customers updated every step of the way.

For sellers, ShopEZ offers a powerful dashboard equipped with efficient order management tools and insightful analytics. Vendors can track performance, manage inventory, monitor sales trends, and optimize their strategies to drive business growth.

ShopEZ combines convenience, security, and smart business tools—bringing the future of online shopping to both customers and sellers.

**Status:** completed
**Domain:** E-Commerce
**Progress:** 100%

---

## Key Features

### Customer Storefront
- **Dynamic Landing Page (`/`)**: Admin-managed hero banner, category cards, *Recommended for You* picks, and trending products.
- **Product Discovery (`/products`)**: Search bar, category & gender filters, and sorting (Popular, Price Low to High, Price High to Low, Highest Discount).
- **Product Details & Reviews (`/product/:id`)**: Image gallery carousel, discount breakdown, live stock status, size & quantity selectors, *Add to Cart*, *Buy Now*, and customer rating/reviews.
- **Cart & Secure Checkout (`/cart`)**: Live price summary (Total MRP, Discount, Delivery Charges, Final Price), stock-validated quantity controls, checkout modal, and instant order confirmation.
- **Profile & Order Tracking (`/profile`)**: Account details, order history with live status badges, and self-service order cancellation with automatic stock restoration.

### Seller / Admin Dashboard
- **Dashboard & Analytics (`/admin`)**: KPI cards (`Total Users`, `All Products`, `All Orders`, `Total Revenue`), interactive Recharts graphs (Revenue by Category & Order Status Distribution), Low Stock Inventory Alerts, and live storefront banner updates.
- **User Directory (`/admin/users`)**: View all registered users, roles, and order counts.
- **Product Management (`/admin/products`, `/admin/new-product`, `/admin/update-product/:id`)**: Full CRUD for products, carousel images, sizes, categories, discounts, and inventory stock.
- **Order Management (`/admin/orders`)**: View all orders with shipping details and update fulfillment statuses (`order placed`, `in-transit`, `delivered`, `cancelled`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (Vite), React Router v6, Tailwind CSS v4, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js (ES Modules), Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Database** | MongoDB (MongoDB Atlas or Local MongoDB) — `users`, `admin`, `products`, `cart`, `orders` |

---

## Project Structure

```text
.
├── Client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/         # Navbar, AdminNavbar, Footer, ProductCard, FilterSidebar, CheckoutModal, ProtectedRoute
│   │   ├── context/            # AuthContext, CartContext
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   ├── customer/       # HomePage, ProductsPage, ProductDetailPage, CartPage, ProfilePage
│   │   │   └── admin/          # AdminDashboardPage, AdminUsersPage, AdminProductsPage, AdminNewProductPage, AdminEditProductPage, AdminOrdersPage
│   │   ├── services/           # api.js
│   │   └── utils/              # format.js
│   ├── vercel.json             # SPA routing config for Vercel
│   └── .env.example
├── Server/                     # Express + Mongoose MVC Backend
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   ├── server.js
│   └── .env.example
├── docs/
│   ├── PROJECT_DOCUMENTATION.md
│   └── PHASE_WISE_TEMPLATES.md
├── deliverables/
└── tasks/
```

---

## Getting Started (Local Setup)

### 1. Configure Environment Variables
Copy `Server/.env.example` to `Server/.env` and fill in your MongoDB connection string:
```env
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/shopez
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

*(Optional)* Copy `Client/.env.example` to `Client/.env`:
```env
VITE_API_URL=http://localhost:8000/api
```

### 2. Install Dependencies & Seed Sample Data
```bash
# Backend
cd Server
npm install
npm run seed

# Frontend
cd ../Client
npm install
```

### 3. Run Locally
```bash
# Terminal 1 — Backend (http://localhost:8000)
cd Server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd Client
npm run dev
```

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `customer@shopez.com` | `customer123` |
| **Admin / Seller** | `admin@shopez.com` | `admin123` |

---

## Deployment Guide (Render + Vercel)

1. **Backend (`Server/`) on Render**:
   - Create a new **Web Service** linked to this repository.
   - Root Directory: `Server` | Build Command: `npm install` | Start Command: `npm start`.
   - Set environment variables: `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` (your Vercel URL, e.g., `https://your-app.vercel.app`).
2. **Frontend (`Client/`) on Vercel**:
   - Import this repository on Vercel.
   - Root Directory: `Client` | Framework Preset: `Vite`.
   - Set environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.

---

## Documentation
- [Project Documentation](./docs/PROJECT_DOCUMENTATION.md)
- [Phase-Wise Milestone Templates](./docs/PHASE_WISE_TEMPLATES.md)
