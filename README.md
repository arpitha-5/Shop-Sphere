# 🛍️ Arpitha — Curated for everyday distinction

Arpitha is a full-stack storefront built around a carefully curated collection of fashion, technology, accessories, and everyday objects. It combines a React frontend with a Node.js, Express, and MongoDB backend.

Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Redux Toolkit, Express.js, MongoDB, and Razorpay, the project covers catalog discovery, cart management, checkout, order tracking, and administration.

---
# ✨ Vision

The project presents an approachable shopping experience with clear product presentation, responsive layouts, useful search and filtering, and consistent account and order workflows.

Whether browsing products, comparing items, managing orders, or processing payments, every interaction is designed to feel smooth, modern, and engaging.

---

# 🚀 Live Features

## 🎨 Theme Studio

One of the platform's standout features is its dynamic Theme Studio, allowing users to personalize the shopping experience in real time.

### Editorial Luxury
- Warm alabaster backgrounds
- Elegant Playfair Display typography
- Burnished bronze accents
- Magazine-inspired layouts

### Modern Minimal
- Clean white surfaces
- Geometric sans-serif typography
- Minimalistic design language
- Structured product grids

### Dark Luxury
- Deep obsidian surfaces
- Premium gold highlights
- Cinematic contrast styling
- Luxury-brand aesthetics

### Customization Options

Users can personalize:

- Accent colors
- Theme selection
- Card styles
- Layout preferences
- Visual density

All preferences persist automatically using localStorage.

---

# 🛒 Advanced Product Catalog

The catalog includes:

### Categories

- Men's Fashion
- Women's Fashion
- Electronics
- Accessories

### Product Features

- High-quality product galleries
- Alternate hover image previews
- Multiple color variants
- Multiple size selections
- Detailed specifications
- Smart product recommendations
- Product ratings & reviews

### Luxury Shopping Experience

- Quick View modals
- Side-by-side comparison system
- Wishlist functionality
- Save for Later functionality
- Animated product interactions
- Framer Motion transitions

---

# 🔍 Smart Search Experience

The storefront includes an advanced command-style search system.

### Features

- Global search overlay
- Keyboard shortcut support

```text
Ctrl + K
```

- Real-time search
- Product filtering
- Category suggestions
- Instant results
- Search history support

---

# ⚖️ Product Comparison System

Customers can compare products side-by-side before purchase.

### Capabilities

- Compare up to 4 products
- Detailed specifications
- Pricing comparison
- Feature comparison
- Review comparison
- Visual comparison cards

This helps buyers make informed purchasing decisions.

---

# 🛍️ Complete Shopping Workflow

## Cart Management

The cart system includes:

- Slide-over cart drawer
- Quantity management
- Dynamic pricing updates
- Shipping calculations
- Tax calculations
- Coupon support

### Free Shipping Progress

A visual progress system encourages larger purchases by displaying:

```text
You're ₹X away from Free Shipping
```

---

## Save For Later

Users can move products between:

- Shopping Cart
- Saved Items

without losing selections.

---

# 🎟️ Coupon System

Built-in promotional discount management.

### Development Sample Coupons

These offers are development fixtures and are not loaded in production. Create active coupons through the administrator tools before advertising them.

| Coupon | Discount |
|----------|-----------|
| ARPITHA20 | 20% |
| LUXURY15 | 15% |
| WELCOME25 | 25% |

Features include:

- Validation rules
- Percentage discounts
- Expiry support
- Admin management
- Secure backend verification

---

# 💳 Secure Checkout Experience

The checkout uses a modern multi-step flow.

### Checkout Workflow

#### Step 1

Customer Information

- Name
- Email
- Phone Number

#### Step 2

Shipping Address

- Address
- City
- State
- Postal Code
- Country

#### Step 3

Order Review

- Product Summary
- Price Summary
- Shipping Cost
- Tax Information

#### Step 4

Payment Processing

- Razorpay Gateway
- Development payment simulation
- Secure Verification

---

# ✅ Zod-Powered Validation

Form validation includes:

- Required field checks
- Address validation
- Email verification
- Phone validation
- Payment validation

This ensures clean and reliable order submissions.

---

# 💰 Razorpay Integration

Integrated Razorpay payment processing provides:

- Secure transactions
- Order creation
- Signature verification
- Payment confirmation
- Transaction tracking

### Payment Modes

- Razorpay Live Payments
- Razorpay Test Mode
- Development payment mode

---

# 📦 Advanced Order Management

After purchase, users can track their order through a visually animated tracking workflow.

### 6-Stage Order Tracking

1. Order Placed
2. Payment Confirmed
3. Processing
4. Packed
5. Shipped
6. Delivered

Features:

- Real-time status updates
- Animated progress indicators
- Order timeline visualization
- History tracking

---

# 👨‍💼 Admin Operations Dashboard

An enterprise-level admin panel enables store management.

### Dashboard Modules

#### Analytics

- Revenue tracking
- Sales reports
- Order statistics
- Customer insights

#### Product Management

- Create products
- Update products
- Delete products
- Manage stock

#### Order Management

- View orders
- Update statuses
- Process shipments
- Manage refunds

#### Customer Management

- Customer records
- Order histories
- Account monitoring

---

# 🔐 Authentication & Security

Authentication is handled with role-aware account flows.

### Features

- JWT Authentication
- Password Hashing
- Protected Routes
- Role-Based Access Control
- Secure API Access
- Session Validation

---

# ⚙️ Backend Architecture

The backend follows a modular and scalable architecture using:

- Node.js
- Express.js
- MongoDB
- Mongoose

---

# 📚 Database Models

### User

Handles:

- Registration
- Authentication
- Profile information
- Order history

### Product

Stores:

- Product details
- Variants
- Images
- Pricing

### Category

Maintains product categorization.

### Cart

Tracks customer cart state and synchronization.

### Order

Stores complete order information and status.

### Review

Manages user-generated ratings and reviews.

### Coupon

Handles discount management and promotions.

### Address

Stores shipping and billing information.

---

# 🛡️ Backend Reliability

Backend protections include:

### Price Validation

Ensures prices cannot be manipulated by frontend requests.

### Inventory Validation

Prevents purchases exceeding available stock.

### Coupon Validation

Verifies discounts securely on the server.

### Payment Verification

Protects against forged transactions.

### Order Validation

Ensures order integrity before processing.

---

# 🔄 MongoDB Fallback System

A unique resilience feature automatically switches to an in-memory fallback when MongoDB is unavailable.

Benefits:

- Easier local development
- Better testing experience
- Reduced setup complexity
- Improved fault tolerance

---

# 🎥 Animations & User Experience

Framer Motion powers an immersive user experience.

Included animations:

- Page transitions
- Product reveals
- Hover interactions
- Cart animations
- Checkout transitions
- Order tracking visuals
- Modal animations

---

# 🏗️ Tech Stack

## Frontend

- React 19
- TypeScript
- Vite
- Redux Toolkit
- React Router
- Tailwind CSS
- Framer Motion
- Zod

---

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Razorpay

---

## Deployment

- Vercel
- MongoDB Atlas
- Render / Railway / VPS Compatible

---

# 📂 Project Structure

```text
Arpitha/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── services/
│   │   ├── utils/
│   │   └── assets/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── models/
│   ├── services/
│   ├── config/
│   └── utils/
│
└── README.md
```

---

# 🚀 Quick Start

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## Backend Setup

```bash
cd backend
npm install
npm run dev
```

Copy `backend/.env.example` to `backend/.env` before starting the API. Local development uses MongoDB at `127.0.0.1`; sample catalog data is only loaded outside production. Create a customer account through the app to test account features.
For a separate frontend/API deployment, set `VITE_API_URL` in the frontend build environment to the API's `/api` URL; otherwise production builds expect a same-origin `/api` reverse proxy.

Backend runs on:

```text
http://localhost:5000
```

## Production Configuration

Set `NODE_ENV=production` and configure a remote `MONGO_URI`, a randomly generated `JWT_SECRET` of at least 32 characters, `CLIENT_URL` using HTTPS, and live Razorpay keys. Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 12 characters to provision the administrator account at startup. Production startup fails if these values are missing or invalid, or if MongoDB is unavailable. Never commit `.env` files. Administrators sign in from `/auth` using the **Administrator sign in** option; only admin accounts can access the dashboard and all-customer records.

The admin bootstrap uses the environment-provided password and updates that account when the value changes. Use a shared rate-limit store when deploying multiple API instances. Password reset and automated refunds are not configured; the app does not claim either succeeded.

Run backend checks with `npm test` from the `backend` directory.

---

# 🌟 Future Roadmap

### AI Features

- AI Product Recommendations
- Personalized Shopping Assistant
- Smart Outfit Suggestions
- Predictive Search

### Commerce Enhancements

- Multiple Payment Gateways
- Subscription Products
- Multi-vendor Marketplace
- Inventory Forecasting

### User Features

- Loyalty Program
- Reward Points
- Referral System
- Social Shopping

### Analytics

- Advanced Reporting
- Revenue Forecasting
- Customer Segmentation
- Sales Intelligence

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to GitHub
5. Open a Pull Request

---

# 📄 License

Licensed under the MIT License.

---

# 👨‍💻 Author

### Arpitha Medharametla

Software Engineer | Full Stack Developer | AI Enthusiast

- GitHub: https://github.com/arpitha-5

---
