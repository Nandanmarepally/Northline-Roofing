# Northline Roofing Cost Estimator

> A configuration-driven roofing cost estimation platform built for **Northline Roofing & Exteriors** (Columbus, OH), enabling homeowners to receive instant project estimates through a dynamic questionnaire while allowing authorized owners to manage pricing, questions, and customer leads in real time.

---

## Live Application

- **Frontend / Estimator:** [https://northline-roofing-client-7tei.vercel.app](https://northline-roofing-client-7tei.vercel.app)
- **Backend API:** [https://northline-roofing.onrender.com](https://northline-roofing.onrender.com)
- **API Health Check:** [https://northline-roofing.onrender.com/health](https://northline-roofing.onrender.com/health)
- **GitHub Repository:** [https://github.com/Nandanmarepally/Northline-Roofing](https://github.com/Nandanmarepally/Northline-Roofing)

---

## Evaluation Credentials (Owner Portal)

For evaluating and reviewing the **Owner Portal** and admin features:

| Field | Value |
|---|---|
| **Live Owner Portal URL** | [https://northline-roofing-client-7tei.vercel.app/admin/login](https://northline-roofing-client-7tei.vercel.app/admin/login) |
| **Local Owner Portal URL** | [http://localhost:3000/admin](http://localhost:3000/admin) (or `/admin/login`) |
| **Username** | `wantace123` |
| **Password** | `estimator123` |

> [!NOTE]
> All authentication is managed via secure, signed JWT tokens transmitted in `HttpOnly`, `SameSite=None` (HTTPS production) cookies with full CORS credentials support.

---

## Overview

The **Northline Roofing Cost Estimator** solves the friction of traditional roofing quotes by providing homeowners with immediate, reliable price ranges without requiring initial on-site sales calls. 

Unlike traditional estimators with hardcoded questions and rates, this platform is **100% configuration-driven**:
- The **database is the single source of truth** for all business data, questions, material rates, pitch/storey multipliers, and fee modifiers.
- The **Next.js frontend contains zero hardcoded pricing rates or question schemas**, dynamically rendering wizard steps from the backend API.
- The **Owner Panel allows real-time modifications** to questions, pricing rates, and calculation modifiers that take effect immediately on subsequent estimates without rebuilding or redeploying the application.

---

## Key Features

### Homeowner Experience
- **Landing Page & Carousel**: Fast, responsive landing page featuring project photography, trust badges, and direct estimation CTA.
- **Dynamic Multi-Step Questionnaire**: Wizard steps and input controls (number fields with min/max bounds, radio selections, dropdowns) generated on-the-fly from the active configuration.
- **Client-Side Validation**: Immediate input feedback and range validation powered by React Hook Form and Zod.
- **Lead Capture**: Homeowners submit contact details (Name, Phone, Email) alongside their project specifications.
- **Instant Project Estimate Range**: Displays server-calculated minimum and maximum project cost ranges with currency formatting.

### Owner & Admin Experience
- **Owner Portal Authentication**: JWT-secured login with route guards and session management.
- **Executive Dashboard**: Overview of key metrics including total lead submissions, active configuration version, and recent customer submissions.
- **Real-Time Configuration Editor**:
  - Edit business metadata (Company Name, Region, Currency code).
  - Activate or deactivate individual questions without deleting data.
  - Update material unit rates (`$/sq ft`), pitch multipliers, storey multipliers, and tear-off rates.
  - Adjust project modifiers: Material Waste Factor (%), Flat Municipal Permit Fee ($), and Estimate Range Spread (±%).
  - Atomic auto-incrementing `config_version` on every save.
- **Lead Management**: Filterable and searchable table of all captured leads, with timestamping, calculated estimate ranges, and full answer breakdowns.

---

## Architecture & System Design

```mermaid
flowchart TB

    User["Homeowner"]
    Owner["Business Owner / Admin"]

    subgraph Frontend["Next.js Frontend (Port 3000)"]
        Landing["Landing Page & Showcase"]
        Estimator["Dynamic Estimator Wizard"]
        OwnerPanel["Owner Dashboard & Config Editor"]
    end

    subgraph Backend["Express.js REST API (Port 4000)"]
        API["API Router"]
        AuthMiddleware["JWT Auth Guard"]
        ConfigController["Config Controller"]
        CalculatorService["Pure Calculator Engine"]
        LeadController["Lead Controller"]
    end

    subgraph Database["MongoDB Atlas"]
        ConfigCollection[("Configuration Collection")]
        LeadsCollection[("Leads Collection")]
    end

    User --> Landing
    Landing --> Estimator
    Estimator -- "GET /api/config" --> API
    Estimator -- "POST /api/estimate" --> API

    Owner --> OwnerPanel
    OwnerPanel -- "POST /api/auth/login" --> API
    OwnerPanel -- "GET/PUT /api/admin/config" --> AuthMiddleware
    OwnerPanel -- "GET /api/admin/leads" --> AuthMiddleware

    API --> ConfigController
    API --> CalculatorService
    API --> LeadController
    AuthMiddleware --> LeadController
    AuthMiddleware --> ConfigController

    ConfigController --> ConfigCollection
    CalculatorService --> ConfigCollection
    LeadController --> LeadsCollection
```

---

## Mathematical Calculation Engine

All estimation math is executed exclusively on the backend within a pure calculator function (`server/src/services/calculator.ts`) covered by comprehensive unit tests:

$$\text{Base Material Cost} = \text{Roof Area} \times \text{Material Rate} \times (1 + \text{Waste Factor})$$

$$\text{Tear-Off Cost} = \text{Roof Area} \times \text{Tear-Off Rate}$$

$$\text{Adjusted Subtotal} = (\text{Base Material Cost} + \text{Tear-Off Cost}) \times \text{Pitch Multiplier} \times \text{Stories Multiplier}$$

$$\text{Mid Estimate} = \text{Adjusted Subtotal} + \text{Permit Flat Fee}$$

$$\text{Estimate Low} = \text{Round}(\text{Mid Estimate} \times (1 - \text{Range Spread}))$$

$$\text{Estimate High} = \text{Round}(\text{Mid Estimate} \times (1 + \text{Range Spread}))$$

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Frontend Framework** | Next.js | `16.3.1` (Turbopack) | App Router, Server & Client Components |
| **Frontend Language** | TypeScript | `^5` | Strict static typing |
| **Styling & UI** | Tailwind CSS & shadcn/ui | `^4` / `^4.18` | Modern styling and design system |
| **Forms & Validation** | React Hook Form & Zod | `^7.85` / `^4.4` | Client-side form management & schema validation |
| **Backend Framework** | Express.js | `^4.19` | RESTful API server |
| **Backend Language** | TypeScript & ts-node-dev | `^5.5` / `^2.0` | Typed backend execution with hot-reload |
| **Database & ODM** | MongoDB Atlas & Mongoose | `^8.4` | Document store and schema modeling |
| **Authentication** | JSON Web Tokens & bcryptjs | `^9.0` / `^2.4` | Signed session tokens in HttpOnly cookies |
| **Testing Framework** | Jest & ts-jest | `^29.7` | Unit tests for calculation formulas |

---

## Project Structure

```text
roof-estimator/
├── package.json                 # Root monorepo workspace configuration
├── README.md                    # Project documentation & reviewer guide
├── DECISIONS.md                 # Architectural decisions & design rationale
├── AI_LOG.md                    # Pair-programming log & implementation diary
│
├── client/                      # Next.js Frontend Application
│   ├── app/
│   │   ├── page.tsx             # Landing page with project showcase carousel
│   │   ├── layout.tsx           # Global HTML shell & font definitions
│   │   ├── estimator/           # Dynamic questionnaire & estimate results
│   │   └── admin/               # Authenticated Owner Portal
│   │       ├── page.tsx         # Executive dashboard & metrics
│   │       ├── config/          # Live configuration & rate editor
│   │       ├── leads/           # Lead table & detailed submission views
│   │       └── login/           # Owner authentication view
│   ├── components/              # UI components & dynamic step renderers
│   ├── services/                # API clients for public config & admin actions
│   └── lib/                     # Utilities & API fetch wrapper
│
└── server/                      # Express.js Backend Application
    ├── src/
    │   ├── index.ts             # Express app setup, CORS, Helmet & routes
    │   ├── config/              # MongoDB connection & TLS resilience
    │   ├── controllers/         # Config, Estimate, Auth, and Admin handlers
    │   ├── models/              # Mongoose schemas (Config, Lead)
    │   ├── routes/              # Express route definitions
    │   ├── services/            # Pure calculation engine
    │   ├── validators/          # Zod request validation schemas
    │   └── middleware/          # JWT auth guard & centralized error handler
    ├── seed/
    │   └── seed.ts              # Database initialization & seed script
    └── tests/
        └── calculator.test.ts   # 14 unit test scenarios for pricing math
```

---

## API Specification

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/config` | Retrieves active questions, options, and business info |
| `POST` | `/api/estimate` | Validates answers against DB, computes range, saves lead |

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Validates credentials and sets `HttpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Clears authentication cookie |
| `GET` | `/api/auth/me` | Validates session for current request |

### Admin Endpoints (Requires Auth Cookie)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/config` | Retrieves full configuration including inactive questions |
| `PUT` | `/api/admin/config` | Updates pricing rates, questions, and increments version |
| `GET` | `/api/admin/leads` | Retrieves all customer leads sorted newest first |
| `GET` | `/api/admin/leads/:id` | Retrieves single lead details with submitted answer map |

---

## Getting Started Locally

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher
- **MongoDB**: MongoDB Atlas cluster or local MongoDB instance

### 1. Installation
Clone the repository and install workspace dependencies:
```bash
git clone <repository-url>
cd roof-estimator
npm install
```

### 2. Configure Environment Variables
Create `.env` in `server/`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/roof-estimator?retryWrites=true&w=majority
JWT_SECRET=your-secure-jwt-secret-key-at-least-32-chars
JWT_EXPIRES_IN=7d
ADMIN_USERNAME=wantace123
ADMIN_PASSWORD=estimator123
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Create `.env.local` in `client/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Seed Database
Populate MongoDB with the initial Northline Roofing configuration:
```bash
npm run seed
```

### 4. Run Development Servers
Start both the Express API and Next.js frontend concurrently:
```bash
# Terminal 1 — Backend (Port 4000)
npm run dev:server

# Terminal 2 — Frontend (Port 3000)
npm run dev:client
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running Automated Tests

Run the backend unit test suite:
```bash
npm run test:server
```

### Test Coverage (14/14 Scenarios Passing)
1. Basic calculation (Asphalt 3-tab, low pitch, 1 story, 0 layers, 2000 sq ft)
2. Premium material rate differentials (Metal Standing Seam vs Asphalt)
3. Pitch multiplier scaling (Steep `1.30` vs Low `1.0`)
4. Multi-storey height multiplier scaling (`1.08` for 2 storeys)
5. Tear-off layer removal costs ($1.15/sq ft)
6. Waste factor variations (0% vs 10% material overage)
7. Flat permit fee addition ($350)
8. Range spread calculations (±12% lower/upper bounds)
9. Validation error on invalid material choice (HTTP 400)
10. Validation error on invalid pitch choice (HTTP 400)
11. Validation error on unrecognized question key (HTTP 400)
12. New construction calculation (0 existing layers)
13. Linear area scaling (12,000 sq ft maximum roof bound)
14. Currency propagation from configuration database
