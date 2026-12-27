# QuickBite — Full-Stack Online Food Delivery System

QuickBite is a full-stack online food delivery web application built with **React, TypeScript, Vite, Tailwind CSS**, **Node.js, Express.js**, and **SQLite (`better-sqlite3`)**.

![photo_2025-09-02_16-49-33](https://github.com/user-attachments/assets/249af18b-e3f6-4673-b210-fe95ecf0f637)
![photo_2025-09-02_16-49-20](https://github.com/user-attachments/assets/b3730a4c-579a-401c-b3c5-ff2faa15f42a)
![photo_2025-09-02_16-48-59](https://github.com/user-attachments/assets/b6c34d5d-9628-4a50-93e5-e75ba9ee3197)

## Architecture & Project Structure

- `src/` — React + TypeScript + Tailwind CSS frontend (`App.tsx`, `context/`, `components/`, `services/api.ts`)
- `backend/` — Express.js + SQLite (`better-sqlite3` with WAL mode & foreign keys enabled) REST API
  - `backend/src/db/` — SQLite schema (`users`, `restaurants`, `menu_items`, `orders`, `order_items`) and automatic initial seeding
  - `backend/src/routes/` — Auth (`register`, `login`, `me`), Restaurants & Menus, and protected Orders routes
  - `backend/src/middleware/` — JWT Bearer authentication & centralized error handling
  - `backend/tests/e2e.test.js` — Automated end-to-end API verification against a temporary SQLite database
- `.env.example` — Environment variable template for backend and frontend configuration

## Features

- **Real SQLite Persistence:** Automatic schema setup (`WAL` mode + `PRAGMA foreign_keys = ON`) and idempotent first-run seeding with restaurants, categorized menus, and verified dish images.
- **JWT Authentication & Security:** Passwords hashed with `bcryptjs`, Bearer token authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`), and strict order ownership enforcement.
- **Server-Authoritative Pricing:** Order subtotals, delivery fees ($2.99 standard, free on orders $35+), and totals are calculated strictly on the backend from SQLite prices.
- **Live Restaurant Search & Menu Ordering:** Search by restaurant, cuisine, or dish name, filter by cuisine or featured status, browse categorized menus, manage cart quantities, and checkout with inline validation.
- **Live Order Tracking:** Follow order status transitions (`Pending` → `Preparing` → `Out for Delivery` → `Delivered`) on the Order History & Tracking page.

## Getting Started

### Prerequisites

- Node.js (v18+ or v20+ recommended)
- npm

### 1. Environment Setup

Copy `.env.example` to `.env` and set a strong `JWT_SECRET` for production:

```bash
cp .env.example .env
```

### 2. Install Dependencies

Install both frontend and backend dependencies:

```bash
npm install
cd backend && npm install && cd ..
```

### 3. Run the Backend API (`http://localhost:5000`)

```bash
cd backend
npm run dev
```

On first startup, the backend creates the SQLite database at `backend/data/quickbite.sqlite` (or `DB_PATH`) and automatically seeds 6 restaurants, full menus, and a demo customer account (`demo@quickbite.app` / `QuickBite123!`).

### 4. Run the Frontend App (`http://localhost:5173`)

In a second terminal at the project root:

```bash
npm run dev
```

Vite proxies `/api/*` requests directly to `http://localhost:5000` (configured in `vite.config.ts`). If deploying frontend and backend separately, set `VITE_API_URL` to your backend origin.

## Scripts & Verification

- **Frontend production build:** `npm run build`
- **Frontend lint:** `npm run lint`
- **Backend syntax check:** `node --check backend/src/server.js`
- **Backend E2E test (temporary SQLite DB):**
  ```bash
  cd backend
  npm run test:e2e
  ```

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and SQLite health status |
| `POST` | `/api/auth/register` | Public | Register a customer account & receive JWT |
| `POST` | `/api/auth/login` | Public | Sign in & receive JWT |
| `GET` | `/api/auth/me` | Bearer | Get current authenticated user profile |
| `GET` | `/api/restaurants` | Public | Search, filter, and sort restaurants |
| `GET` | `/api/restaurants/:id` | Public | Get restaurant details and menu items |
| `GET` | `/api/orders` | Bearer | List authenticated user's orders |
| `GET` | `/api/orders/:id` | Bearer | Get specific order (owner only) |
| `POST` | `/api/orders` | Bearer | Place order (server-calculated pricing) |
| `PATCH` | `/api/orders/:id/status` | Bearer | Advance or cancel order status |
