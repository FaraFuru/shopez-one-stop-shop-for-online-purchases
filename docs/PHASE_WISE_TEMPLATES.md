# ShopEZ — Phase-Wise Project Templates (Week 1 – Week 5)

---

## Week 1: Project Setup and Configuration

- **Goal**: Set up the MERN workspace, install dependencies, and initialize project structure.
- **Completed Tasks**:
  1. Created `Client/` (React + Vite + Tailwind CSS v4) and `Server/` (Node.js + Express) directories.
  2. Installed frontend libraries (`react-router-dom`, `axios`, `lucide-react`, `recharts`, `react-hot-toast`, `@tailwindcss/vite`).
  3. Installed backend libraries (`express`, `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `nodemon`).
  4. Structured backend MVC folders (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`) and created `.gitignore` and `.env.example` templates.
- **Status**: Completed.

---

## Week 2: Database Development

- **Goal**: Configure MongoDB connection and implement all five Mongoose schemas.
- **Completed Tasks**:
  1. Configured `Server/config/db.js` to connect to MongoDB Atlas via `MONGO_URI`.
  2. Implemented 5 Mongoose models in `Server/models/`:
     - `User` (`users`): username, unique email, hashed password, usertype.
     - `Admin` (`admin`): storefront banner URL and categories list.
     - `Product` (`products`): title, description, mainImg, carousel, sizes, category, gender, price, discount, stock, rating, numReviews, and embedded reviews.
     - `Cart` (`cart`): userId, productId, product snapshot, size, numeric quantity, price, discount.
     - `Order` (`orders`): userId, productId, customer shipping info, item details, finalPrice, paymentMethod, orderDate, deliveryDate, and orderStatus.
  3. Created `Server/seed.js` to populate sample accounts, storefront config, 15 products across 5 categories, and initial orders.
- **Status**: Completed.

---

## Week 3: Backend Development

- **Goal**: Build REST API routes, authentication/authorization middleware, and error handling.
- **Completed Tasks**:
  1. Created `Server/server.js` with Express, CORS configuration, JSON parsing, `/api/health`, and centralized error middleware.
  2. Implemented `authMiddleware.js` (`protect` JWT check and `adminOnly` guard) and `errorMiddleware.js`.
  3. Built controllers and route modules for Auth (`/api/auth`), Products & Reviews (`/api/products`), Cart (`/api/cart`), Orders (`/api/orders`), and Admin Config & Analytics (`/api/admin`).
  4. Added server-side price calculations, cart stock limits, all-or-nothing cart checkout validation, and automatic stock deduction/restoration.
- **Status**: Completed.

---

## Week 4: Frontend Development

- **Goal**: Design and implement Customer Storefront and Admin Dashboard interfaces integrated with the backend API.
- **Completed Tasks**:
  1. Built Axios API client with JWT Bearer interceptor (`src/services/api.js`), `AuthContext`, `CartContext`, and `ProtectedRoute`.
  2. Created reusable UI components: `Navbar`, `AdminNavbar`, `Footer`, `ProductCard`, `FilterSidebar`, and accessible `CheckoutModal` with instant order confirmation.
  3. Built all Customer pages: `HomePage`, `ProductsPage`, `ProductDetailPage`, `AuthPage`, `CartPage`, and `ProfilePage`.
  4. Built all Admin pages: `AdminDashboardPage` (KPIs, Recharts analytics, low-stock alerts, banner manager), `AdminUsersPage`, `AdminProductsPage`, `AdminNewProductPage`, `AdminEditProductPage`, and `AdminOrdersPage`.
- **Status**: Completed.

---

## Week 5: Integration, Testing & Deployment Readiness

- **Goal**: Verify full-stack integration, finalize documentation, and prepare for deployment and submission.
- **Completed Tasks**:
  1. Verified end-to-end authentication, catalog filtering, reviews, cart, checkout, order cancellation, and admin management flows against MongoDB Atlas.
  2. Verified production build (`npm run build`) in `Client/` with zero build errors.
  3. Added `Client/vercel.json` and multi-origin CORS support in `Server/server.js` for cloud deployment (Vercel + Render).
  4. Finalized `README.md`, `docs/PROJECT_DOCUMENTATION.md`, and `docs/PHASE_WISE_TEMPLATES.md`, and pushed clean code to GitHub.
- **Status**: Completed.
