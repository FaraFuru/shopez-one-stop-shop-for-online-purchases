# ShopEZ: One-Stop Shop for Online Purchases — Project Documentation

---

## 1. Introduction

**ShopEZ** is a full-stack e-commerce web application developed using the **MERN Stack** (MongoDB, Express.js, React.js, and Node.js). The platform simplifies online product discovery, comparison, and purchasing for customers while giving sellers a dedicated dashboard for order fulfillment, inventory tracking, and sales analytics.

### User Scenario: Sarah's Birthday Gift
Sarah, a busy professional, needs to find a birthday gift for her best friend Emily without spending hours browsing multiple websites:
1. **Product Discovery**: Sarah opens ShopEZ, selects the *Fashion* category, and refines results using the gender (*Women*) and price filters.
2. **Recommendations & Reviews**: In the *Recommended for You* section, she finds the *18K Gold Plated Heritage Bangle* featuring customer reviews and a 25% discount.
3. **Checkout**: She adds the item to her cart (or uses *Buy Now*), enters Emily's shipping details, chooses a payment method, and completes checkout.
4. **Instant Order Confirmation**: ShopEZ immediately confirms the order with a reference ID and estimated delivery date.
5. **Seller Order Management**: On the Admin Dashboard, the seller views the incoming order, checks inventory alerts, and updates the fulfillment status from `order placed` to `in-transit` and `delivered`.

---

## 2. Problem Statement

Online shoppers frequently deal with cluttered interfaces, scattered product information, lack of transparent discounts, and cumbersome checkout experiences. On the seller side, vendors often lack integrated tools to manage product listings, track stock levels, process orders efficiently, and analyze category revenue.

ShopEZ addresses both challenges through a single integrated web platform backed by a MongoDB database and RESTful Express API.

---

## 3. Project Objectives

1. Develop a user-friendly and intuitive online shopping platform that simplifies product browsing and purchasing.
2. Provide detailed product information, authentic customer reviews, and real-time discounts to support informed buying decisions.
3. Implement a secure checkout system with JWT authentication, password hashing, server-side price calculation, and stock validation.
4. Offer instant order confirmation and smooth order tracking in the user profile.
5. Design a seller/admin dashboard for product CRUD, banner updates, user oversight, order management, and inventory control.
6. Provide visual analytics charts and low-stock alerts to help sellers make data-driven business decisions.
7. Deliver a complete, responsive full-stack MERN e-commerce solution.

---

## 4. System Requirements

### Software Requirements
- **Operating System**: Windows 10/11, macOS, or Linux
- **Runtime**: Node.js (v18+) and npm
- **Frontend**: React 18 (Vite), React Router v6, Tailwind CSS v4, Axios, Recharts, Lucide React
- **Backend**: Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **Database**: MongoDB Atlas (Cloud) or local MongoDB Community Server
- **Development Tools**: Visual Studio Code, Git & GitHub, Chrome/Firefox

### Hardware Requirements
- **Processor**: Intel Core i5 (8th Gen+) / AMD Ryzen 5 or higher
- **RAM**: Minimum 8 GB (16 GB recommended)
- **Storage**: At least 1 GB free space
- **Display**: 1366×768 or higher

---

## 5. System Architecture

### 5.1 Technical Architecture (MERN Stack)
```mermaid
flowchart LR
    A["Frontend: React + Vite + Tailwind CSS"] <-->|"REST API (JSON + JWT)"| B["Backend: Node.js + Express MVC"]
    B <-->|"Mongoose ODM"| C["Database: MongoDB"]
```

### 5.2 Backend MVC Pattern
- **Models (`Server/models/`)**: Mongoose schemas for `User`, `Admin`, `Product`, `Cart`, and `Order`.
- **Controllers (`Server/controllers/`)**: Business logic for authentication, product filtering/reviews, cart validation, checkout stock deduction/restoration, and seller analytics.
- **Routes (`Server/routes/`)**: REST endpoints protected by `protect` (JWT verification) and `adminOnly` role middleware.

---

## 6. Database Schema & ER Diagram

```mermaid
erDiagram
    USERS ||--o{ CART : "owns"
    USERS ||--o{ ORDERS : "places"
    PRODUCTS ||--o{ CART : "added to"
    PRODUCTS ||--o{ ORDERS : "purchased in"

    USERS {
        ObjectId _id PK
        String username
        String email UK
        String password
        String usertype
    }
    ADMIN {
        ObjectId _id PK
        String banner
        Array categories
    }
    PRODUCTS {
        ObjectId _id PK
        String title
        String description
        String mainImg
        Array carousel
        Array sizes
        String category
        String gender
        Number price
        Number discount
        Number stock
        Number rating
        Number numReviews
        Array reviews
    }
    CART {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId productId FK
        String title
        String size
        Number quantity
        Number price
        Number discount
    }
    ORDERS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId productId FK
        String name
        String email
        String mobile
        String address
        String pincode
        String title
        String size
        Number quantity
        Number price
        Number discount
        Number finalPrice
        String paymentMethod
        String orderDate
        String deliveryDate
        String orderStatus
    }
```

### Security & Data Integrity
- **Password & Token Security**: Passwords are hashed with `bcryptjs` prior to storage, and protected API routes authenticate requests using signed JSON Web Tokens (`Authorization: Bearer <token>`).
- **Role Access**: Administrative endpoints enforce `adminOnly` middleware (`usertype === 'admin'`). For academic evaluation convenience, the registration form retains the `Customer` / `Admin` role selector specified in the project requirements; in a production rollout, admin provisioning would be restricted to internal invitations.
- **Stock & Price Integrity**: Checkout recalculates totals on the server from live database records and performs all-or-nothing stock verification before deducting inventory. Cancelling an order automatically restores stock.

---

## 7. Application Modules & Pages

### Customer Modules
1. **Landing Page (`/`)**: Dynamic storefront banner, category navigation cards, *Recommended for You*, and *Trending Products*.
2. **Products Catalog (`/products`)**: Multi-category filter, gender filter, sorting options, and live keyword search.
3. **Product Detail (`/product/:id`)**: Image carousel, pricing with discount savings, stock indicator, size & quantity selectors, *Add to Cart*, *Buy Now*, and *Customer Reviews*.
4. **Authentication (`/auth`)**: Unified Login and Registration form with quick-fill demo accounts.
5. **Shopping Cart & Checkout (`/cart`)**: Cart item controls, Price Details summary card, Checkout modal, and Instant Order Confirmation screen.
6. **User Profile (`/profile`)**: User account details, logout button, order history with status badges, and *Cancel Order*.

### Admin / Seller Modules
7. **Admin Dashboard (`/admin`)**: Dark-mode dashboard with 4 KPI stat cards, Recharts *Revenue by Category* and *Order Status Distribution* charts, *Low Stock Inventory Alert*, and *Update Storefront Banner*.
8. **All Users (`/admin/users`)**: Tabular view of registered users with role badges and order counts.
9. **All Products (`/admin/products`)**: Filterable catalog with stock badges, Update, and Delete actions.
10. **New / Update Product (`/admin/new-product`, `/admin/update-product/:id`)**: Product form supporting carousel image URLs, sizes, gender, categories, pricing, discounts, and stock.
11. **All Orders (`/admin/orders`)**: Order fulfillment view with customer shipping details, status selector, Update, and Cancel controls.

---

## 8. Testing Summary

All primary user and seller flows were tested end-to-end against MongoDB Atlas:
- User registration, duplicate email validation, login, JWT verification, and role-based route protection.
- Product search, category/gender filtering, sorting, and review submission.
- Cart quantity validation against available stock, all-or-nothing cart checkout, direct Buy Now checkout, automatic stock deduction, and stock restoration on cancellation.
- Admin dashboard analytics, banner updates, user listing, product CRUD, and order status transitions.
- Frontend production build verified via `npm run build` with zero errors.

---

## 9. Conclusion

ShopEZ delivers an end-to-end MERN e-commerce solution that balances a clean, responsive customer shopping experience with practical seller tools for inventory, order fulfillment, and performance analytics.
