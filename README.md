# College Marketplace (OLX-style)

A full-stack, mobile-first marketplace for buying and selling used **books**, **notes**, and **reusable materials** within a college. Role-based access (Admin & Client), cart, checkout, and Stripe payment integration.

## Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, Stripe
- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, React Router, Stripe Elements

## Features

- **Roles:** Admin (manage all products & orders), Client (list items, add to cart, checkout)
- **Categories:** Books, Notes, Reusable items
- **Cart:** Add/update/remove items, quantity, proceed to checkout
- **Checkout:** Shipping details + Stripe payment (card)
- **Responsive:** Mobile-first layout, responsive navbar & footer
- **Animations:** Page transitions and micro-interactions (Framer Motion)

## Quick start

### 1. MongoDB

Have MongoDB running locally (e.g. `mongod`) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and note the connection URI.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, and optionally STRIPE_SECRET_KEY
npm install
npm run dev
```

Server runs at **http://localhost:5000**.

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env: set VITE_STRIPE_PUBLISHABLE_KEY (from Stripe Dashboard)
npm install
npm run dev
```

App runs at **http://localhost:5173**.

### 4. Stripe (for payments)

1. Create a [Stripe](https://stripe.com) account and get **Test** keys.
2. **Backend `.env`:** `STRIPE_SECRET_KEY=sk_test_...`
3. **Frontend `.env`:** `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`
4. Test card: `4242 4242 4242 4242`. Without Stripe keys, checkout will show “payment not configured”.

### 5. Run order

**Start the backend first**, then the frontend. The frontend proxies `/api` to `http://localhost:5000`, so the backend must run on port 5000 (default). If you see “Cannot reach server” or requests fail, check that:
- Backend is running: `cd backend && npm run dev`
- `backend/.env` has `MONGODB_URI` and `JWT_SECRET` set
- MongoDB is running or your Atlas URI is correct

### 6. First admin user

Register normally via the app, then set role in MongoDB:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

## Scripts

| Where      | Command       | Description        |
|-----------|----------------|--------------------|
| Backend   | `npm run dev`  | Start API (watch)  |
| Backend   | `npm start`    | Start API          |
| Frontend  | `npm run dev`  | Start dev server   |
| Frontend  | `npm run build`| Production build   |

## Project structure

```
backend/
  config/db.js
  middleware/auth.js
  models/ (User, Product, Cart, Order)
  routes/ (auth, products, cart, orders, payment)
  server.js
frontend/
  src/
    api/client.js
    components/ (Layout, Navbar, Footer)
    context/AuthContext.jsx
    pages/ (Home, Listings, ProductDetail, Cart, Checkout, Login, Register, AdminDashboard, MyListings, MyOrders)
  index.html, main.jsx, index.css
```

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- `GET /api/products/seller/me`, `GET /api/products/admin/all` (admin)
- `GET /api/cart`, `POST /api/cart/add`, `PUT /api/cart/update/:productId`, `DELETE /api/cart/remove/:productId`
- `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders`, `PATCH /api/orders/:id/status` (admin)
- `POST /api/payment/create-payment-intent`

All protected routes use header: `Authorization: Bearer <token>`.

---

© College use only. Customize college name and branding as needed.
