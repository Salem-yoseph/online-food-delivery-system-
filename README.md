# Gebeta (ገበታ) — Ethiopian Online Food Delivery Platform

**Gebeta (ገበታ)** is a full-stack Ethiopian online food delivery web application centered in **Addis Ababa**, built with **React, TypeScript, Vite, Tailwind CSS, Leaflet + OpenStreetMap**, **Node.js, Express.js**, and **SQLite (`better-sqlite3`)**.

<img width="1366" height="728" alt="image" src="https://github.com/user-attachments/assets/041cb881-a97e-4ee5-9bfe-090f79806bbe" />

<img width="1366" height="728" alt="image" src="https://github.com/user-attachments/assets/f2e0e879-8530-4312-8362-f23474f9f77e" />

## Architecture & Project Structure

- `src/` — React + TypeScript + Tailwind CSS frontend (`App.tsx`, `context/`, `components/`, `services/api.ts`, `utils/addisMap.ts`)
- `backend/` — Express.js + SQLite (`better-sqlite3` with WAL mode & foreign keys enabled) REST API
  - `backend/src/db/` — SQLite schema (`users`, `restaurants`, `menu_items`, `orders`, `order_items`) and automatic Addis Ababa seeding
  - `backend/src/routes/` — Auth (`register`, `login`, `me`), Restaurants & Menus, and protected Orders routes
  - `backend/src/middleware/` — JWT Bearer authentication & centralized error handling
  - `backend/tests/e2e.test.js` — Automated end-to-end API verification against a temporary SQLite database
- `.env.example` — Environment variable template for backend and frontend configuration

## Features

- **Authentic Addis Ababa Kitchens & Menus:** Seeded with **Yod Abyssinia Traditional**, **Kategna Ethiopian Kitchen**, **2000 Habesha Cultural**, **Tomoca & Bakery**, **Bole Burger & Pizza**, and **Addis Juice & Smoothie Bar**, with category filtering (`All`, `Traditional`, `Fasting (Tsom)`, `Tibs & Grill`, `Coffee & Bakery`, `Fast Food`, `Juices`).
- **Interactive Live Addis Ababa GPS Map (`Leaflet` + `OpenStreetMap`):** Order History & Tracking renders an interactive Addis Ababa delivery map with pickup & drop-off pins, planned route polyline, live moving rider marker, ETA countdown, and a **Simulate Rider Movement** control.
- **ETB Pricing & Server-Authoritative Totals:** Order subtotals, delivery fees (`60 ETB` standard, free on orders `800 ETB+`), and totals are calculated strictly on the backend from SQLite prices.
- **JWT Authentication & Security:** Passwords hashed with `bcryptjs`, Bearer token authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`), and strict order ownership checks.
- **Ethiopian Payment Methods:** Supports `Telebirr`, `CBE Birr`, `Cash on Delivery`, and `Bank Card`.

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

On first startup, the backend creates the SQLite database at `backend/data/gebeta.sqlite` (or `DB_PATH`) and automatically seeds the 6 Addis Ababa restaurants, Ethiopian menus, and a demo customer account (`selam@gebeta.et` / `Gebeta123!`).

### 4. Run the Frontend App (`http://localhost:5173`)

In a second terminal at the project root:

```bash
npm run dev
```

Vite proxies `/api/*` requests directly to `http://localhost:5000` (configured in `vite.config.ts`).

## Scripts & Verification

- **Frontend typecheck:** `npx tsc --noEmit`
- **Frontend production build:** `npm run build`
- **Frontend lint:** `npm run lint`
- **Backend syntax check:** `node --check backend/src/server.js`
- **Backend E2E test (temporary SQLite DB):**
  ```bash
  cd backend
  npm run test:e2e
  ```
