# Enterprise MERN Investment, Daily ROI & Multi-Level Referral SaaS Platform

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-v4.19-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%20v8-brightgreen.svg)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-v18.3-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v3.4-blueviolet.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A production-grade, enterprise-ready SaaS application built with the MERN stack (MongoDB, Express.js, React, Node.js). Designed following strict enterprise software engineering practices: modular MVC architecture, service layer abstraction, repository database pattern, MongoDB ACID transactions (`startSession`), idempotent midnight ROI cron scheduler, and a sleek modern SaaS admin dashboard.

---

## Table of Contents

- [Architectural Overview](#architectural-overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Folder Architecture](#folder-architecture)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Business Logic & Commission Model](#business-logic--commission-model)
- [Daily ROI Cron Job Engine](#daily-roi-cron-job-engine)
- [Responsive UI/UX & Viewport Matrix](#responsive-uiux--viewport-matrix)
- [Security & Performance](#security--performance)
- [Postman Collection](#postman-collection)
- [Future Improvements](#future-improvements)

---

## Architectural Overview

The platform strictly implements **Separation of Concerns** using standard enterprise design patterns:

```
[ HTTP Request ] -> [ Rate Limiter / Helmet / Sanitizer ]
                         |
                 [ Zod Validator ]
                         |
                [ Controller Layer ] (HTTP Response Mapping)
                         |
                 [ Service Layer ]   (Business Logic & ACID Sessions)
                         |
               [ Repository Layer ]  (Mongoose ORM with .lean() Optimization)
                         |
                 [ MongoDB Database ]
```

1. **Transactional Integrity**: All multi-step financial updates (investment creation, daily ROI payouts, referral bonuses) execute inside MongoDB ACID transactions (`startSession`).
2. **Idempotent Cron Execution**: Daily ROI payouts use a unique composite key (`payoutBatchId`: `${investmentId}_${YYYY-MM-DD}`). Attempts to re-run payouts on the same calendar date are safely rejected by MongoDB unique database constraints.
3. **Optimized Ancestor Hierarchy**: User documents maintain a pre-calculated `sponsorsPath` array containing ancestor user ObjectIds, enabling $O(1)$ ancestor lookups for up to 5 levels of referral commission payouts.

---

## Key Features

- **Authentication & Security**: JWT access token authentication, bcrypt password hashing (min 6 chars), express-rate-limiter, express-mongo-sanitize, Helmet HTTP headers, CORS policies.
- **Investment Management**: Flexible capital packages with 1.5% daily returns over a 200-day duration.
- **Automated Midnight ROI Engine**: Automated `node-cron` job executing daily at midnight (`0 0 * * *`) with single-flight concurrency locking.
- **Multi-Level Referral System**: 5-tier referral bonus structure (Level 1: 5%, Level 2: 3%, Level 3: 2%, Level 4: 1%, Level 5: 0.5%).
- **Interactive Referral Tree**: Recursive expandable tree graph visualization supporting unlimited depth.
- **Audit Ledger**: Complete `WalletTransaction` audit trail recording all balance changes (`balanceBefore`, `balanceAfter`, reference IDs).
- **Responsive SaaS Dashboard**: Mobile-first responsive UI built with React 18, Vite, Tailwind CSS, TanStack Query (React Query v5), React Hook Form, and Recharts.

---

## Tech Stack

### Backend Stack
- **Runtime**: Node.js (ES Modules `import/export`)
- **Framework**: Express.js
- **Database ORM**: MongoDB with Mongoose (v8+)
- **Scheduler**: `node-cron`
- **Validation & Security**: `zod`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`

### Frontend Stack
- **Framework & Build Tool**: React 18 + Vite
- **State Management**: TanStack Query (React Query v5) + React AuthContext
- **Form Management**: React Hook Form
- **Styling**: Tailwind CSS + Lucide Icons + Inter Font
- **Data Visualization**: Recharts (Area & Bar Charts)

---

## Folder Architecture

```
Task app/
├── backend/
│   ├── src/
│   │   ├── config/             # Environment & DB configurations
│   │   ├── constants/          # Application enums, HTTP codes, referral tiers
│   │   ├── controllers/        # Request handlers (Auth, Investment, Wallet, Referral, Admin)
│   │   ├── cron/               # Daily ROI node-cron jobs
│   │   ├── database/           # Connection setup
│   │   ├── helpers/            # Financial rounder & referral code generators
│   │   ├── middlewares/        # Auth, rate-limiter, validator, error handler, sanitizer
│   │   ├── models/             # Mongoose Schemas (User, Investment, ROIHistory, ReferralIncome, WalletTransaction)
│   │   ├── repositories/       # Database abstraction layer (.lean() enabled)
│   │   ├── routes/             # Express API routes (/api/v1/*)
│   │   ├── services/           # Business logic (Auth, Investment, Referral, Wallet, Cron)
│   │   ├── utils/              # ApiResponse, ApiError, asyncHandler, logger, jwt
│   │   └── app.js              # Express app bootstrap & middleware stack
│   ├── .env.example
│   ├── package.json
│   └── server.js               # Entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Primitives (Button, Card, Badge, Modal, Skeleton, EmptyState) & Layout (Sidebar, Header)
│   │   ├── contexts/           # AuthContext
│   │   ├── pages/              # Login, Register, Dashboard, Investments, RoiHistory, ReferralIncome, ReferralTree, Profile
│   │   ├── routes/             # ProtectedRoute wrapper & App router
│   │   ├── services/           # Axios API client
│   │   ├── styles/             # Tailwind directives & global CSS
│   │   └── utils/              # Currency formatters, date formatters, cn helper
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── postman_collection.json     # Complete Postman Collection
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js (v18.0.0 or higher)
- MongoDB Server running locally on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI.

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

Backend will run on `http://localhost:5000`.

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Frontend dashboard will be accessible at `http://localhost:5173`.

---

## Environment Variables

### Backend Configuration (`backend/.env`)

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Express server port |
| `NODE_ENV` | `development` | Server environment |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/enterprise_roi_referral` | MongoDB connection string |
| `JWT_SECRET` | `super_secret_enterprise_jwt_key_2026` | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | `7d` | Access token lifespan |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed CORS frontend origin |
| `DAILY_ROI_CRON_SCHEDULE` | `0 0 * * *` | Midnight cron schedule expression |

---

## API Documentation

All API endpoints are versioned under `/api/v1`.

### 1. Authentication Routes (`/api/v1/auth`)
- `POST /register` - Register a new user with optional referral code (`?ref=CODE`).
- `POST /login` - Authenticate credentials and return JWT token.
- `GET /me` - Get authenticated user profile (`Authorization: Bearer <token>`).

### 2. Investment Routes (`/api/v1/investments`)
- `POST /` - Create a new investment package (min amount $100).
- `GET /` - Paginated user investments list (`page`, `limit`, `status`).
- `GET /summary` - Investment portfolio metrics summary.

### 3. Wallet Routes (`/api/v1/wallet`)
- `GET /transactions` - Paginated wallet transaction audit ledger (`type`).
- `GET /roi-history` - Paginated daily ROI payouts history.
- `GET /referral-history` - Paginated referral commission history.
- `GET /overview` - Real-time wallet balances overview.

### 4. Referral Routes (`/api/v1/referrals`)
- `GET /tree` - Recursive expandable referral tree hierarchy graph.
- `GET /direct` - List direct Level-1 sponsored referrals.
- `GET /summary` - Referral earnings breakdown by Levels 1 to 5.

### 5. Admin Routes (`/api/v1/admin`)
- `POST /trigger-roi-cron` - Manually trigger daily ROI payout cron execution.

---

## Business Logic & Commission Model

### Multi-Level Referral Commissions Structure
When a user purchases an investment package:
- **Level 1 (Direct Sponsor)**: 5.0% commission
- **Level 2 (Grand Sponsor)**: 3.0% commission
- **Level 3**: 2.0% commission
- **Level 4**: 1.0% commission
- **Level 5**: 0.5% commission

All referral commissions are credited atomically into the respective sponsor's wallet balance inside the investment creation transaction session.

---

## Daily ROI Cron Job Engine

- **Schedule**: Runs every midnight (`0 0 * * *`).
- **Rate**: 1.5% daily return of invested package capital.
- **Duration**: 200 Days per package.
- **Idempotency Guarantee**: Each payout generates a unique composite key (`payoutBatchId`: `${investmentId}_${YYYY-MM-DD}`). Re-running the cron on the same date cleanly skips processed payouts without creating duplicate credits.

---

## Responsive UI/UX & Viewport Matrix

The dashboard has been verified across 11 target viewport widths:

| Viewport Width | Device Target | Navigation Strategy |
| :--- | :--- | :--- |
| **320px** | Small Mobile (iPhone SE) | Top Header + Drawer Navigation |
| **375px** | Mobile Standard (iPhone 12/13/14) | Top Header + Drawer Navigation |
| **390px** | Mobile Modern | Top Header + Drawer Navigation |
| **425px** | Large Mobile | Touch-friendly target sizing (min 44px) |
| **768px** | Tablet Portrait (iPad) | Compact Collapsible Sidebar Navigation |
| **820px** | Tablet Modern | Compact Collapsible Sidebar Navigation |
| **1024px** | Laptop Standard | Permanent/Collapsible Sidebar |
| **1280px** | Desktop Wide (1080p) | Permanent Desktop Sidebar |
| **1440px** | QHD Desktop | Centered Container Boundaries (`max-w-7xl`) |
| **1920px** | Full HD Desktop | Responsive Multi-column Grid Layouts |
| **2560px** | 4K Ultra-wide | Scaled Container Max-widths |

---

## Postman Collection

A complete, ready-to-import Postman collection is included in the project root:

📄 `postman_collection.json`

### How to Import
1. Open Postman.
2. Click **Import** -> Select `postman_collection.json`.
3. Set the `baseUrl` variable to `http://localhost:5000/api/v1`.
4. Execute `Login User` -> Copy token to `authToken` collection variable.

---

## Future Improvements

- **WebSockets / Socket.io**: Real-time push notifications when daily ROI payouts or team referral bonuses drop.
- **Automated Crypto Gateway**: Integration with USDT / BTC deposit & withdrawal automated processing.
- **Two-Factor Authentication (2FA)**: Time-based One-Time Password (TOTP) for withdrawals and security updates.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
