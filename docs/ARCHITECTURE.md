# Architecture

This document explains how the codebase is organised and why.

## Layers

The application follows a conventional layered structure. A request flows
top-to-bottom, and each layer only talks to the one directly beneath it.

### 1. Routes (`src/routes`)
Declarative definitions that wire an HTTP method + path to a chain of
middleware and a controller. Route files also carry OpenAPI (`@openapi`)
annotations that Swagger reads to build the docs. Routes never contain logic.

### 2. Middleware (`src/middleware`)
Cross-cutting concerns applied per-route or globally:

- `auth.js` — verifies the Bearer access token and loads the user.
- `rbac.js` — `authorize(...permissions)` / `authorizeRoles(...roles)` guards.
- `validate.js` — parses `body` / `query` / `params` against a Zod schema and
  replaces the raw input with the coerced, validated value.
- `rateLimiter.js` — global + stricter auth limiters.
- `auditLogger.js` — records an audit entry after a successful mutation.
- `errorHandler.js` — 404 handler + a central error normaliser.

### 3. Controllers (`src/controllers`)
Thin adapters: read the (already validated) request, call a service, and shape
the response using the shared `sendSuccess` envelope. No business rules here.

### 4. Services (`src/services`)
The heart of the app. Services own business logic, orchestrate multiple models,
enforce invariants, and throw `ApiError` for expected failure cases. They are
framework-agnostic (no `req`/`res`), which makes them easy to reason about.

### 5. Models (`src/models`)
Mongoose schemas defining shape, indexes, hooks (e.g. password hashing) and
document methods (e.g. `comparePassword`). Several collections use **partial
unique indexes** to enforce invariants at the database level.

## Pure logic (`src/utils`, `src/constants`)

Anything that can be expressed without a database or HTTP lives here:

- `payrollCalculator.js` — gross/net, provident fund, progressive tax, LOP.
- `depreciation.js` — straight-line book value.
- `roles.js` — role → permission mapping and resolution.
- `token.js` — sign/verify/hash JWTs.

These are the most heavily unit-tested files because they encode the trickiest
rules and have no external dependencies.

## Request lifecycle example: assigning an asset

```
POST /api/v1/assets/:id/assign
  → globalLimiter            (rate limiting)
  → authenticate             (valid JWT? load user)
  → authorize(ASSET_ASSIGN)  (does the user's roles grant this permission?)
  → validate(idParam)        (is :id a valid ObjectId?)
  → validate(assignAssetSchema)  (is the body well-formed?)
  → auditLog('asset.assign') (schedule an audit entry on success)
  → controller.assign        (call the service, send response)
      → assetService.assign()
          - assert asset exists and is AVAILABLE
          - assert employee exists
          - create AssetAssignment (unique active index prevents doubles)
          - flip asset.status → ASSIGNED, set assignedTo
```

## Error handling strategy

Services throw `ApiError` (which carries an HTTP status). The central
`errorHandler` also translates framework errors into the same shape:

- Mongoose `CastError` → 400
- Mongoose duplicate key (`11000`) → 409
- Mongoose `ValidationError` → 422
- Zod failures (via `validate`) → 422 with a `field`/`message` list
- Anything else → 500 (with stack in non-production)

## Configuration & bootstrap

`src/config/index.js` is the single place that reads `process.env`. Everything
else imports the typed `config` object. `app.js` builds the Express app but does
not listen; `server.js` connects the database, starts listening, and installs
graceful-shutdown handlers. This split lets tests import the app directly.
