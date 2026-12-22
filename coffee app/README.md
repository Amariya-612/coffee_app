# Buna Coffee — Authentic Ethiopian Coffee E-Commerce Application

A full-stack, responsive e-commerce marketplace celebrating Ethiopian coffee from **Sidama**, **Yirgacheffe**, and **Jimma**. Built around the **Buna Coffee** visual identity and eight-screen design system.

---

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, React Router DOM, Tailwind CSS, Axios, Lucide React, React Hook Form, Zod, Vitest + React Testing Library
- **Backend (`server/`)**: Node.js, Express, REST API (`/api/v1`), JWT (`HttpOnly` cookie + Bearer fallback), bcrypt, Zod validation, Helmet, CORS, rate limiting, Multer (with optional Cloudinary upload), Vitest + Supertest
- **Database**: PostgreSQL + Prisma ORM

---

## Project Structure

```text
buna-coffee/
├── client/                  # React + Vite frontend
│   ├── public/images/       # Ethiopian coffee photography assets
│   └── src/
│       ├── components/      # BrandLogo, Button, Loader, ConfirmDialog, ProductCard, AppLayout
│       ├── context/         # AuthContext, CartContext (guest + DB merge), WishlistContext, ToastContext
│       ├── pages/           # Splash, Home, Explore, ProductDetails, Cart, Checkout, Tracking, Profile, Auth, Admin
│       ├── routes/          # ProtectedRoute (customer & admin guards)
│       ├── services/        # Axios API client
│       ├── styles/          # Tailwind + Ethiopian geometric motif CSS
│       └── utils/           # ETB formatting, status metadata, price multipliers
├── server/                  # Express + Prisma REST API
│   ├── prisma/
│   │   ├── schema.prisma    # PostgreSQL relational schema (13 models)
│   │   └── seed.js          # Demonstration regions, categories, products, reviews, users, sample order
│   ├── src/
│   │   ├── config/          # env.js, prisma.js
│   │   ├── controllers/     # Auth, Products, Catalog, Cart, Orders, Payments, Social, Users, Admin
│   │   ├── middleware/      # Auth/RBAC, Zod validation, errorHandler, rateLimiters, upload
│   │   ├── routes/          # /api/v1 REST routes
│   │   ├── services/        # paymentService (COD, Sandbox, Chapa live, Telebirr adapter)
│   │   ├── utils/           # apiResponse, errors, authoritative pricing/totals
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js
│   │   └── server.js
│   └── tests/               # Vitest + Supertest API & pricing tests
├── docker-compose.yml       # Optional local PostgreSQL 16 container
├── .env.example             # Environment variable template
└── package.json             # Root convenience scripts
```

---

## Prerequisites

- **Node.js** 18+ (tested on Node `v26.13.0`)
- **npm** 9+
- **PostgreSQL** 14+ (local install, Docker via `docker-compose.yml`, or managed provider such as Neon / Supabase)

---

## Setup & Installation

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment variables

Copy `.env.example` into `server/.env` (and optionally `client/.env`):

- `server/.env` is already pre-created for local development — update `DATABASE_URL` to point to your PostgreSQL instance and replace `JWT_SECRET` with a strong random secret before production deployment.
- Leave `PAYMENT_MODE="sandbox"` during development to test online payment flows safely without real charges.

### 3. Start PostgreSQL (if using Docker)

```bash
docker compose up -d
```

### 4. Generate Prisma client, run migrations & seed demo data

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 5. Run the development servers

In two terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000/api/v1)
npm run dev:server

# Terminal 2 — React Vite App (http://localhost:5173)
npm run dev:client
```

Vite automatically proxies `/api` and `/uploads` to `http://localhost:5000`.

---

## Seeded Demonstration Accounts

All seeded catalog items, reviews, and accounts are **clearly marked demonstration data**:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `amariya@bunacoffee.et` | `Coffee@2026!` |
| **Admin** | `admin@bunacoffee.et` | `Admin@Buna2026!` |

Sample tracked order number: **`BC-20261225`**  
Demo promo codes (server-validated): **`BUNA10`** (10% off), **`WELCOME15`** (15% off), **`ETHIOPIA20`** (20% off)  
Free delivery threshold: **`ETB 1,500`** (standard fee: `ETB 50`)

---

## Eight Core Customer Screens + Admin Dashboard

1. **Splash / Onboarding** (`/splash`) — Atmospheric pouring coffee hero, brand mark, Get Started, Sign In, and Create Account.
2. **Home Page** (`/home`) — Greeting, search, hero banner carousel, circular categories row, popular products, Sidama/Yirgacheffe/Jimma regional collections, Buna ceremony culture feature, promo banner, demo reviews, newsletter signup, footer, and mobile bottom nav.
3. **Explore Coffee** (`/explore`) — Live search, region pill filters, category/roast/price filters, sorting, grid/list toggle, pagination.
4. **Product Details** (`/products/:id`) — Image gallery, ETB price, Roast/Process/Variety specs, flavor notes, size selector (`250g`/`500g`/`1kg` or drink sizes), customization dropdowns, stock validation, quantity stepper, wishlist toggle, reviews & submission, related products.
5. **Shopping Cart** (`/cart`) — Guest `localStorage` cart with automatic database merge on login, quantity steppers, item removal, clear cart confirmation, promo code, subtotal/delivery/discount/total breakdown.
6. **Checkout & Payment** (`/checkout`) — Saved address picker, delivery form, Cash on Delivery, configurable Telebirr/Chapa providers, explicit Sandbox test confirmation modal (never fakes live charges or exposes secrets).
7. **Order Tracking** (`/tracking/:orderNumber`) — Order confirmation header, 6-step vertical timeline with database timestamps, estimated delivery card, address & payment status badges, ordered items list.
8. **User Profile** (`/profile`) — Order history, saved addresses CRUD, wishlist, edit personal details, change password, help/about, logout.
9. **Admin Dashboard** (`/admin`) — Protected by server-side `ADMIN` RBAC: KPI overview, 30-day sales chart, low-stock alerts, product CRUD with Multer/Cloudinary image upload, order & payment status management, customer account activation/suspension.

---

## API Endpoints (`/api/v1`)

- **Auth**: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password`
- **Products**: `GET /products`, `GET /products/:id`, `POST /products` *(Admin)*, `PUT /products/:id` *(Admin)*, `DELETE /products/:id` *(Admin)*
- **Catalog**: `GET/POST/PUT/DELETE /categories`, `GET/POST/PUT /regions`
- **Cart**: `GET /cart`, `POST /cart/items`, `POST /cart/merge`, `PUT /cart/items/:id`, `DELETE /cart/items/:id`, `DELETE /cart`
- **Orders**: `POST /orders`, `GET /orders`, `GET /orders/:id`, `GET /orders/track/:orderNumber`
- **Payments**: `POST /payments/initialize`, `POST /payments/webhook`, `POST /payments/:id/sandbox-verify`, `GET /payments/:id/status`
- **Social**: `GET/POST /products/:id/reviews`, `GET /reviews/recent`, `GET/POST/DELETE /wishlist`, `POST /newsletter`
- **Users**: `GET/PUT /users/profile`, `GET/POST/PUT/DELETE /users/addresses`
- **Admin**: `GET /admin/dashboard`, `GET /admin/orders`, `PUT /admin/orders/:id/status`, `GET /admin/customers`, `PUT /admin/customers/:id/status`, `GET /admin/inventory`

---

## Payment Integration Notes

- **Cash on Delivery (`COD`)**: Ready out of the box.
- **Chapa (`CHAPA`)**: Set `PAYMENT_MODE=chapa`, `CHAPA_SECRET_KEY`, and `CHAPA_WEBHOOK_SECRET` in `server/.env`. Checkout initializes real Chapa transactions and verifies webhooks via HMAC signature + server-side `/transaction/verify/:tx_ref`.
- **Telebirr (`TELEBIRR`)**: Adapter scaffolded in `server/src/services/paymentService.js`. Configure `TELEBIRR_*` credentials and add merchant RSA signing per Telebirr's official API docs before switching out of sandbox mode.

---

## Running Tests & Production Build

```bash
# Run backend Vitest + Supertest suite
npm run test:server

# Run frontend Vitest + React Testing Library suite
npm run test:client

# Build client production bundle
npm run build
```

---

## Production Deployment Checklist

1. Provision managed PostgreSQL (e.g., Neon, Supabase, Render, RDS) and set `DATABASE_URL`.
2. Deploy `server/` with `NODE_ENV=production`, a strong `JWT_SECRET`, accurate `CLIENT_URL`, and `npm run prisma:migrate:deploy`.
3. Configure Cloudinary (`CLOUDINARY_*`) for persistent product image uploads in ephemeral hosting environments.
4. Build `client/` (`npm run build`) with `VITE_API_URL` pointing to your deployed API URL and host `client/dist/` on Vercel, Netlify, or Cloudflare Pages.
5. Enable HTTPS so `HttpOnly; Secure; SameSite=None` cookies function cleanly across domains.
