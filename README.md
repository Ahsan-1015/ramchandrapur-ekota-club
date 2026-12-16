# 🏛️ Ramchandrapur Ekota Club — Digital Club Management Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2.3-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.3-E0234E?style=flat-square&logo=nestjs)](https://nestjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/atlas)
[![Redis](https://img.shields.io/badge/Redis-ioredis%20%2B%20L1%20Fallback-DC382D?style=flat-square&logo=redis)](https://redis.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4.5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Turborepo](https://img.shields.io/badge/Turborepo-Monorepo-ef4444?style=flat-square&logo=turborepo)](https://turbo.build/)

> **Ramchandrapur Ekota Club (রামচন্দ্রপুর একতা ক্লাব)** is a full-stack digital club management platform for a community social organization in Chatmohar, Pabna, Bangladesh. Built with **Next.js 14 App Router**, **NestJS 10**, **MongoDB Atlas**, **Redis**, and **Turborepo**.

---

## 🌟 Key Features

### 🌐 1. Dynamic Public Website (`apps/web`)
- **Live Home Page (`/`)**:
  - **Hero Membership Card**: Displays the logged-in member's digital membership record or a featured active club member from MongoDB.
  - **Live Statistics Counter**: Real-time counts of registered members, volunteer blood donors, net club fund balance, and events.
  - **Interactive Blood Donor Search (`#blood-donors`)**: Filter active volunteer blood donors by blood group (`A+`, `A-`, `B+`, `B-`, `O+`, `O-`, `AB+`, `AB-`) with direct call links.
  - **Upcoming Events & Official Notice Board**: Live upcoming/ongoing events and pinned/recent notices from the API.
  - **Dynamic President's Message**: Loads the active President/Admin profile dynamically from the members database.
  - **Financial Transparency Ledger (`#transparency`)**: Live total income, total expense, current balance, and verified transaction log.
  - **FAQ & Emergency Widgets**: Interactive FAQ accordion, scroll progress bar, and floating blood-donor shortcut.
- **Public Directory Pages**:
  - `/about` — Club mission & vision
  - `/committee` — Live Executive Committee directory filtered and ordered by leadership roles (`PRESIDENT`, `SECRETARY`, `TREASURER`, `COMMITTEE_MEMBER`, `SUPER_ADMIN`)
  - `/members` — Full blood donor & active member directory with blood-group filtering
  - `/events` — Upcoming & ongoing events schedule with attendance counts
  - `/notices` — Pinned and archived official notices with validated attachment links
  - `/contact` — Club contact details and inquiry form
  - `/privacy` & `/terms` — Privacy Policy and Terms of Use pages

### 🔐 2. Authentication & Member Registration
- `/register` — Full membership application form (`PENDING` approval queue with sequential `REC-YYYY-XXXX` membership ID generation).
- `/login` — Email/password login with JWT (`httpOnly` cookie configured with `SameSite=None; Secure` in production for cross-origin Vercel → Render requests) and role syncing.
- `/forgot-password` — Account password reset endpoint & page.

### 🎛️ 3. Role-Based Access Control (RBAC) Dashboard (`/dashboard`)
Dynamic navigation and permissions powered by `RbacContext` across **7 roles** (`SUPER_ADMIN`, `PRESIDENT`, `SECRETARY`, `TREASURER`, `COMMITTEE_MEMBER`, `VOLUNTEER`, `MEMBER`), including a live role-preview switcher for `SUPER_ADMIN`:
- **Overview (`/dashboard`)**: Role-specific quick actions, live club KPIs, digital membership ID card with QR token, recent notices, and active poll count.
- **Members (`/dashboard/members`)**: Searchable member table, blood group filter, pending registration approval/rejection queue with role assignment, direct member creation, status toggle (`ACTIVE`/`SUSPENDED`), role updates, and account deletion.
- **Finance (`/dashboard/finance`)**: Live income/expense/balance cards, full transaction register, and voucher creation (`INCOME`/`EXPENSE` across `CASH`, `BKASH`, `NAGAD`, `BANK_TRANSFER`).
- **Events (`/dashboard/events`)**: Create events, update statuses (`UPCOMING`, `ONGOING`, `COMPLETED`, `CANCELLED`), delete events, and check in attendees via QR modal.
- **Notices (`/dashboard/notices`)**: Publish official notices, pin/unpin announcements, and delete notices.
- **Voting & Polls (`/dashboard/voting`)**: Create multi-option polls, cast one-per-user votes, view live vote percentages, and delete polls.
- **Profile & Settings (`/dashboard/settings`)**: Update personal details, blood group, donor status, emergency contact, skills, and upload profile photos.

### ⚡ 4. Backend Caching, Performance & Reliability (`apps/api`)
- **Redis Read-Through Caching (`RedisModule` / `RedisService`)**:
  - Uses `ioredis` (supporting `REDIS_URL` including `rediss://` TLS, or `REDIS_HOST`/`REDIS_PORT`/`REDIS_PASSWORD`).
  - Single-flight request coalescing prevents duplicate concurrent MongoDB queries on cold cache misses.
  - Non-blocking `SCAN` + `UNLINK` prefix invalidation clears affected cache namespaces (`rec:members:*`, `rec:finance:*`, `rec:events:*`, `rec:notices:*`, `rec:voting:*`) automatically on writes.
  - **Bounded L1 In-Memory Fallback**: If external Redis is disconnected or unconfigured, requests seamlessly fall back to an in-memory TTL cache (and MongoDB on miss) instead of failing or hanging.
- **Query, Caching & Network Optimizations**:
  - Eliminated N+1 member-sync queries in `MembersService.findAll()` using `distinct('userId')` + `.lean()` queries, and deduplicated/filtered active member records.
  - Tuned MongoDB Atlas connection pool & timeouts (`serverSelectionTimeoutMS`, `connectTimeoutMS`, `maxPoolSize`) and enabled HTTP gzip `compression` + `helmet` in NestJS.
  - Frontend `fetchApiJson` (`apps/web/src/lib/api.ts`) deduplicates concurrent `GET` requests, retries transient cold-start failures (`502/503/504` / network timeouts), caches in memory + `sessionStorage`, and falls back to `localStorage` snapshots (`getCachedApiSnapshot`).
  - `BloodDonorWidget` reuses the shared `/members` payload for instant client-side blood-group filtering.
  - Added Next.js security headers, `robots.ts`, and optional same-origin `/api/v1/:path*` proxy rewrite (`apps/web/next.config.mjs`).
- **Health, Keep-Warm & API Docs**:
  - `GET /` returns `200 OK` service status and `GET /api/v1` returns detailed health, `redis` connection state, and active `cacheMode` (`redis+memory` or `memory-fallback`).
  - `.github/workflows/keep-api-warm.yml` periodically pings `/api/v1` every 10 minutes to reduce Render free-tier cold starts.
  - Swagger OpenAPI docs available at `/api/docs`.

---

## 🏗️ Monorepo Architecture

```
ramchandrapur-ekota-club/
├── apps/
│   ├── api/                         # NestJS 10 REST API Backend
│   │   ├── src/
│   │   │   ├── database/
│   │   │   │   └── seed.ts          # MongoDB Atlas Seeder Script
│   │   │   ├── modules/
│   │   │   │   ├── auth/            # Registration, JWT Login, Password Reset
│   │   │   │   ├── users/           # User Schema & Lookup Service
│   │   │   │   ├── members/         # Member Profiles, Approvals, Blood Donors & ID Utils
│   │   │   │   ├── finance/         # Transactions Ledger & Summary Aggregation
│   │   │   │   ├── events/          # Events CRUD & QR Attendance Tracking
│   │   │   │   ├── notices/         # Notice Board & Pinning
│   │   │   │   ├── voting/          # Polls & Democratic Voting
│   │   │   │   └── redis/           # Global Redis + L1 Memory Cache Module
│   │   │   ├── app.controller.ts    # Root Health & Cache Status Endpoint
│   │   │   ├── app.module.ts
│   │   │   └── main.ts              # CORS, Compression, Helmet, ValidationPipe, Swagger
│   └── web/                         # Next.js 14 App Router Frontend
│       ├── next.config.mjs          # Security headers & /api/v1 proxy rewrite
│       └── src/
│           ├── app/
│           │   ├── (public)/        # Home, About, Committee, Members, Events, Notices, Contact, Privacy, Terms
│           │   ├── (auth)/          # Login, Register, Forgot Password
│           │   ├── dashboard/       # RBAC Layout, Overview, Members, Finance, Events, Notices, Voting, Settings
│           │   └── robots.ts        # Crawler directives
│           ├── components/home/     # Modular Home Page Sections
│           └── lib/                 # API Base URL, Retry & Snapshot Cache (api.ts), RBAC Context (rbac.tsx)
├── .github/workflows/
│   └── keep-api-warm.yml            # Scheduled Render API warm-up ping
├── packages/
│   ├── types/                       # Shared TypeScript Interfaces & Enums
│   └── validation/                  # Shared Zod Validation Schemas
├── render.yaml                      # Render Web Service Deployment Blueprint
├── pnpm-workspace.yaml              # Monorepo Workspace Config
├── turbo.json                       # Turborepo Pipelines
└── README.md
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **pnpm**: v9.0.0 (`corepack enable` or `npm install -g pnpm@9`)
- **MongoDB Atlas** (or local MongoDB)
- **Redis** *(optional locally — e.g. via Docker; API falls back to in-memory cache if offline)*

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Ahsan-1015/ramchandrapur-ekota-club.git
cd ramchandrapur-ekota-club
pnpm install
```

### 2. Configure Environment Variables

Create `apps/api/.env` (see `apps/api/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/ramchandrapur_ekota_club?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRATION=7d
CLIENT_URL=http://localhost:3000

# Redis (use REDIS_URL for cloud Redis like Upstash/Render, or host/port locally)
REDIS_URL=
REDIS_HOST=localhost
REDIS_PORT=6379
```

Create `apps/web/.env.local` (see `apps/web/.env.example`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

### 3. Optional: Start Local Redis via Docker
```bash
docker run -d --name rec-redis -p 6379:6379 redis:7-alpine
```

### 4. Seed Database (Optional)
```bash
pnpm --filter @ramchandrapur/api run seed
```

### 5. Run Development Servers
```bash
pnpm dev
```
Or run frontend and backend individually:
```bash
pnpm --filter @ramchandrapur/api dev
pnpm --filter @ramchandrapur/web dev
```

Open locally:
- 🌐 **Web Frontend**: [http://localhost:3000](http://localhost:3000)
- 🎛️ **Dashboard**: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
- 🩺 **API Health Check**: [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- 📚 **Swagger API Docs**: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)

---

## 🚀 Production Deployment (Vercel + Render)

- **Frontend (Vercel)**:
  - Set `NEXT_PUBLIC_API_URL=https://ramchandrapur-ekota-club.onrender.com/api/v1` and `API_PROXY_TARGET=https://ramchandrapur-ekota-club.onrender.com` in Vercel Environment Variables (and `apps/web/src/lib/api.ts` guards against `localhost` fallback on non-local hosts). Once Render is kept warm reliably, `NEXT_PUBLIC_API_URL` can also be set to `/api/v1` for same-origin requests via `next.config.mjs`.
- **Backend (Render via `render.yaml`)**:
  - Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://ramchandrapur-ekota-club-web.vercel.app`, and optionally `REDIS_URL` (e.g., Upstash Redis or Render Key Value) in Render Environment Variables.
  - `render.yaml` configures `healthCheckPath: /api/v1`, and `.github/workflows/keep-api-warm.yml` (optionally paired with UptimeRobot) helps keep the service warm.

---

## 🔑 Default Accounts (Seeded)

| Role | Email | Password | Membership ID |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `aaaa.ahshanhabib@gmail.com` | `888888888` | `REC-2026-0001` |

---

## 📄 License & Credits

Created for **Ramchandrapur Ekota Club**, Chatmohar, Pabna, Bangladesh.  
Developed by **Ahsan Habib**. All rights reserved.
