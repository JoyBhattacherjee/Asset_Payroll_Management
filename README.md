# Asset Management & Payroll API

A production-style **Node.js / Express / MongoDB** backend for managing an organisation's **employees, IT assets and payroll**, secured with **role-based access control (RBAC)** and JWT authentication.

Built as a portfolio project to demonstrate clean, layered backend architecture — not just CRUD, but real domain logic: asset assignment lifecycles, straight-line depreciation, salary structures, monthly payroll runs, tax & provident-fund calculation, leave management with loss-of-pay, audit logging and self-service endpoints.

<p align="left">
  <img alt="Node" src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white">
  <img alt="JWT" src="https://img.shields.io/badge/Auth-JWT-orange?logo=jsonwebtokens&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-Jest%20%2B%20Supertest-C21325?logo=jest&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Roles & Permissions](#roles--permissions)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Domain Logic Highlights](#domain-logic-highlights)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Design Decisions](#design-decisions)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

### Authentication & Security

- JWT **access + refresh token** flow with rotation and server-side revocation
- Passwords hashed with **bcrypt**; refresh tokens stored **hashed** (SHA-256)
- **RBAC** with 6 roles and a fine-grained permission map
- **Helmet**, **CORS**, **rate limiting**, **NoSQL-injection sanitisation**, request-size limits
- Centralised, typed error handling and a consistent JSON envelope

### Employee & Organisation Management

- Users, departments, and rich employee profiles (employment type, reporting manager, bank details, leave balances)
- Department heads and headcount reporting

### Asset Management

- Asset **catalogue** with categories and per-category default useful life
- Full asset lifecycle: `AVAILABLE → ASSIGNED → UNDER_MAINTENANCE → RETIRED / LOST`
- **Assignment & return** with a DB-enforced "one active assignment per asset" guarantee
- **Maintenance logs** that automatically flip asset status
- **Straight-line depreciation** and current book value on demand

### Payroll

- Versioned **salary structures** (basic, allowances, deductions, PF rate, taxable flag)
- **Monthly payroll runs** with a lifecycle (`DRAFT → PROCESSING → COMPLETED → APPROVED`)
- Automatic payslip generation: gross, **pro-rated loss-of-pay**, **provident fund**, **progressive income tax**, net pay
- One payslip per employee per run (unique-indexed)

### Leave Management

- Leave requests with balance checks; approvals deduct balances
- **Unpaid** leave automatically feeds loss-of-pay into the next payroll run

### Observability

- **Audit log** of every state-changing action (actor, resource, IP, metadata)
- Structured logging via **Winston** + HTTP logs via **Morgan**
- **Swagger / OpenAPI** docs served at `/docs`

---

## Tech Stack

| Concern         | Choice                                             |
| --------------- | -------------------------------------------------- |
| Runtime         | Node.js 18+                                         |
| Framework       | Express 4                                          |
| Database / ODM  | MongoDB 7 + Mongoose 8                              |
| Auth            | jsonwebtoken, bcryptjs                             |
| Validation      | Zod                                                |
| Security        | helmet, express-rate-limit, express-mongo-sanitize |
| Docs            | swagger-jsdoc, swagger-ui-express                  |
| Logging         | winston, morgan                                    |
| Testing         | Jest, Supertest, mongodb-memory-server             |
| Tooling         | ESLint, Prettier, Nodemon, Docker                  |

---

## Architecture

A classic **layered architecture** keeps concerns separated and the code testable:

```
HTTP Request
   │
   ▼
┌─────────────┐   validation (Zod), auth (JWT), RBAC, rate-limit, audit
│ Middleware  │
└─────────────┘
   │
   ▼
┌─────────────┐   thin: parse req, call service, shape response
│ Controllers │
└─────────────┘
   │
   ▼
┌─────────────┐   business logic, orchestration, invariants
│  Services   │
└─────────────┘
   │
   ▼
┌─────────────┐   Mongoose schemas, indexes, hooks
│   Models    │
└─────────────┘
   │
   ▼
   MongoDB
```

Pure, framework-free logic (payroll math, depreciation, RBAC resolution) lives in `utils/` and `constants/`, so it is unit-tested without spinning up Express or Mongo.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for a deeper walkthrough.

---

## Roles & Permissions

`ADMIN` implicitly holds every permission. Other roles hold a curated subset:

| Capability                    | ADMIN | HR  | PAYROLL | ASSET_MANAGER | MANAGER | EMPLOYEE |
| ----------------------------- | :---: | :-: | :-----: | :-----------: | :-----: | :------: |
| Manage users                  |  ✅   | ✅  |         |               |         |          |
| Manage departments            |  ✅   | ✅  |         |               |         |          |
| Manage employees              |  ✅   | ✅  |         |               |         |          |
| Manage assets                 |  ✅   |     |         |      ✅       |         |          |
| Assign / return assets        |  ✅   |     |         |      ✅       |         |          |
| Manage salary structures      |  ✅   |     |   ✅    |               |         |          |
| Run / approve payroll         |  ✅   |     |   ✅    |               |         |          |
| Approve leave                 |  ✅   | ✅  |         |               |   ✅    |          |
| Request leave                 |  ✅   |     |         |               |   ✅    |    ✅    |
| View own profile / payslips   |  ✅   |     |         |               |   ✅    |    ✅    |
| Read audit logs               |  ✅   |     |         |               |         |          |

The full mapping lives in [`src/constants/roles.js`](src/constants/roles.js).

---

## Getting Started

### Option A — Docker (recommended, zero local setup)

```bash
git clone <your-repo-url>
cd asset-payroll-management-system

# starts MongoDB + the API together
docker compose up --build
```

The API will be at `http://localhost:5000`, docs at `http://localhost:5000/docs`.

To seed demo data into the Dockerised database:

```bash
docker compose exec api npm run seed
```

### Option B — Local Node.js

Prerequisites: Node.js 18+ and a running MongoDB (local or Atlas).

```bash
git clone <your-repo-url>
cd asset-payroll-management-system

npm install
cp .env.example .env        # then edit values as needed

npm run seed                # optional: load demo data
npm run dev                 # start with hot reload (or: npm start)
```

### Try it

After seeding, log in as the admin (credentials printed by the seed script, default `admin@company.com` / `Admin@12345`):

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@company.com","password":"Admin@12345"}'
```

Use the returned `accessToken` as `Authorization: Bearer <token>` on protected routes, or explore everything interactively at **`/docs`**.

---

## Environment Variables

| Variable                 | Description                                  | Default                                   |
| ------------------------ | -------------------------------------------- | ----------------------------------------- |
| `NODE_ENV`               | `development` / `production` / `test`        | `development`                             |
| `PORT`                   | HTTP port                                    | `5000`                                    |
| `API_PREFIX`             | Base path for all routes                     | `/api/v1`                                 |
| `MONGODB_URI`            | MongoDB connection string                    | `mongodb://localhost:27017/asset_payroll_db` |
| `JWT_ACCESS_SECRET`      | Secret for access tokens                     | —                                         |
| `JWT_REFRESH_SECRET`     | Secret for refresh tokens                    | —                                         |
| `JWT_ACCESS_EXPIRES_IN`  | Access-token lifetime                        | `15m`                                     |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime                       | `7d`                                      |
| `BCRYPT_SALT_ROUNDS`     | bcrypt cost factor                           | `10`                                      |
| `RATE_LIMIT_WINDOW_MS`   | Rate-limit window                            | `900000`                                  |
| `RATE_LIMIT_MAX`         | Max requests per window                      | `100`                                     |
| `CORS_ORIGIN`            | Allowed CORS origin(s)                       | `*`                                       |
| `SEED_ADMIN_EMAIL`       | Admin email created by the seed              | `admin@company.com`                       |
| `SEED_ADMIN_PASSWORD`    | Default password for all seeded accounts     | `Admin@12345`                             |

> In production the app **refuses to start** if the JWT secrets are still the default placeholder values.

---

## API Overview

All routes are prefixed with `API_PREFIX` (default `/api/v1`). Full request/response schemas are in the interactive Swagger UI at `/docs` and in [`docs/API.md`](docs/API.md).

| Group        | Sample endpoints                                                                 |
| ------------ | -------------------------------------------------------------------------------- |
| Auth         | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`  |
| Users        | `GET /users`, `POST /users`, `PATCH /users/:id`, `DELETE /users/:id`             |
| Departments  | `GET /departments`, `POST /departments`, `PATCH/DELETE /departments/:id`         |
| Employees    | `GET /employees`, `POST /employees`, `GET /employees/me`, `GET /employees/me/payslips` |
| Assets       | `GET/POST /assets`, `POST /assets/:id/assign`, `POST /assets/:id/return`, `GET /assets/:id/depreciation` |
| Payroll      | `POST /payroll/salary-structures`, `POST /payroll/runs`, `POST /payroll/runs/:id/approve`, `GET /payroll/payslips` |
| Leaves       | `POST /employees/me/leaves`, `GET /leaves`, `PATCH /leaves/:id/review`           |
| Reports      | `GET /reports/dashboard`, `GET /reports/headcount`, `GET /reports/audit-logs`    |

Every response follows a consistent envelope:

```jsonc
// success
{ "success": true, "message": "Assets", "data": [ ... ], "meta": { "page": 1, "total": 42 } }

// error
{ "success": false, "message": "Validation failed", "errors": [ { "field": "email", "message": "Invalid email" } ] }
```

---

## Domain Logic Highlights

**Payslip calculation** (`src/utils/payrollCalculator.js`) is a pure function:

- Gross = basic + allowances
- Loss-of-pay is pro-rated per working day and subtracted
- Provident fund = configurable fraction of basic
- Income tax computed on annualised earned gross using a **progressive slab table**, then divided back to monthly
- Net = gross − (PF + fixed deductions + tax + loss-of-pay)

**Depreciation** (`src/utils/depreciation.js`) uses the straight-line method and never drops below salvage value.

**Data-integrity invariants enforced at the database level** (not just in code):

- One **active** salary structure per employee (partial unique index)
- One **active** assignment per asset (partial unique index)
- One payroll run per month/year, and one payslip per employee per run

---

## Testing

```bash
npm test          # all tests
npm run test:unit # pure-logic unit tests only (no DB needed)
```

- **Unit tests** cover payroll math, tax slabs, depreciation and RBAC resolution — fast and dependency-free.
- **Integration tests** boot the real Express app against an **in-memory MongoDB** (`mongodb-memory-server`) and exercise auth, RBAC enforcement and the full asset assign/return lifecycle via HTTP with Supertest.

---

## Project Structure

```
src/
├── config/         # env config, DB connection, Swagger spec
├── constants/      # roles, permissions, enums
├── controllers/    # thin HTTP handlers
├── middleware/     # auth, rbac, validation, errors, rate-limit, audit
├── models/         # Mongoose schemas (13 collections)
├── routes/         # route definitions + OpenAPI annotations
├── services/       # business logic
├── utils/          # pure helpers (payroll, depreciation, tokens, logger)
├── validators/     # Zod request schemas
├── app.js          # Express app assembly (no listen)
└── server.js       # bootstrap: connect DB, listen, graceful shutdown
scripts/seed.js     # demo data
tests/              # unit + integration
```

---

## Design Decisions

- **Layered, not fat controllers** — controllers stay thin so business rules live in one testable place.
- **`app.js` separate from `server.js`** — the app can be imported into tests without opening a port.
- **Pure domain functions** — payroll/tax/depreciation are framework-free and exhaustively unit-tested.
- **Database-enforced invariants** — partial unique indexes make illegal states unrepresentable even under concurrency.
- **Permission-based RBAC** — routes guard on capabilities, so adding a role is a data change, not a code change.
- **Consistent response envelope & error normalisation** — Mongoose/JWT/Zod errors all map to the same shape.

> Note: payroll run generation is intentionally not wrapped in a Mongo transaction to keep the project runnable on a standalone MongoDB. In a replica-set deployment you would wrap the run + payslip writes in a session for atomicity — this is called out in the code.

---

## Roadmap

Ideas for extending the project further:

- PDF payslip export
- Email notifications (assignment, payroll approved, leave decisions)
- Asset QR-code check-in/out
- Redis-backed refresh-token store & caching
- CI pipeline (GitHub Actions) running lint + tests
- OpenAPI-generated typed client

---

## License

[MIT](LICENSE) — free to use, modify and learn from.
