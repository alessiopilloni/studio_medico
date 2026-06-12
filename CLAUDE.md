# Studio Medico — Claude Code Context

## Project Overview

Italian medical practice management system for nutritional planning with AI.
Doctors (medici) manage patients, create AI-generated meal plans, and track visits (weight, BMI, body fat).
Patients have a read-only view of their assigned plans.

## Tech Stack

- **Backend**: Node.js + Express 5, MySQL2 (promise-based), JWT auth, bcrypt
- **Frontend**: Angular 22 (standalone components, no NgModules), TypeScript 6, Vitest
- **Database**: MySQL — entities: utenti, pazienti, visite, piani_alimentari, giorni_piano, pasti, voci_pasto
- **Auth**: JWT with role field (`medico` / `paziente`), bcrypt hashing, Angular interceptor

## Directory Structure

```
studio_medico/
├── backend/
│   ├── backend_express/
│   │   ├── server.js              # entry point (thin wrapper)
│   │   └── src/
│   │       ├── app.js             # Express app, route mounting
│   │       ├── config/
│   │       │   ├── database.js    # MySQL pool (reads from process.env)
│   │       │   └── env.js         # EMPTY — intentional placeholder
│   │       ├── controllers/       # request handling + response
│   │       ├── middleware/
│   │       │   ├── auth.middleware.js   # EMPTY — needs JWT verification
│   │       │   └── error.middleware.js  # EMPTY — needs centralized error handler
│   │       ├── models/            # DB query functions (parameterized queries)
│   │       ├── routes/            # route definitions (no auth middleware yet)
│   │       └── services/
│   │           └── ai.service.js  # EMPTY — future AI plan generation
│   └── backend_AI/
│       ├── rag_system.py          # Python RAG engine
│       └── rag_db/                # ChromaDB vector database
├── frontend/
│   └── src/app/
│       ├── core/auth/
│       │   ├── auth.service.ts    # localStorage-based token/role storage
│       │   ├── auth.guard.ts      # checks userRole signal (client-side only)
│       │   ├── role.guard.ts      # EMPTY — needs implementation
│       │   └── jwt.interceptor.ts # adds Bearer token to requests
│       └── features/
│           ├── auth/login/        # PLACEHOLDER
│           ├── medico/            # dashboard implemented; others are placeholders
│           └── paziente/          # all PLACEHOLDERS
└── postman/                   # API test collection
```

## Known Bugs (fix before running)

1. ~~**`visite.controller.js`** — casing bug~~ **FIXED** in commit `fc8809d`.
2. **`auth.middleware.js`** — empty file. All backend routes are completely unprotected.
3. **`role.guard.ts`** — empty file. Role-based routing on the frontend is non-functional.
4. **`utenti.routes.js` login regression** — commit `34ef557` removed `ruolo` from the login response and never issues a JWT token. Login returns `{ message, userId }` only; frontend cannot authenticate or route by role until this is fixed.

## Security Issues (OWASP Top 10 audit — see README.md)

### Critical (block production)
- **A01 Broken Access Control**: No backend auth middleware; every endpoint is public.
- **A02 Cryptographic Failures**: JWT and role stored in `localStorage` (XSS-readable); no HTTPS; no token revocation.
- **A04 Insecure Design**: `ruolo` taken from registration request body — anyone can self-register as `medico`.
- **A05 Security Misconfiguration**: `app.use(cors())` with no arguments (all origins allowed); no `helmet`; no rate limiting; no request size limit; raw `error.message` returned to clients.
- **A07 Auth Failures**: Backend never validates JWT on subsequent requests; no password complexity rules; no account lockout; logout is client-side only.

### High
- **A08 Data Integrity**: `localStorage` role can be changed via DevTools; `PUT /piani/:id` allows reassigning a plan to any patient.
- **A09 Logging & Monitoring**: Only `console.log/error`; no audit trail; no failed-login tracking.

### Passing
- **A03 Injection**: All DB queries use parameterized `?` placeholders — no SQL injection risk.
- **A06 Components**: All dependencies are current versions.
- **A10 SSRF**: No outbound HTTP requests in backend currently.

## Incomplete / Stub Components

| File | Status |
|------|--------|
| `backend_express/src/middleware/auth.middleware.js` | Empty — implement JWT verification |
| `backend_express/src/middleware/error.middleware.js` | Empty — implement centralized error handler |
| `backend_express/src/services/ai.service.js` | Empty — core feature, not started |
| `backend_express/src/config/env.js` | Empty — env validation not centralized |
| `frontend/.../login/` | Placeholder only |
| `frontend/.../scheda-paziente/` | Placeholder only |
| `frontend/.../piano-alimentare/` | Placeholder only |
| `frontend/.../dashboard-paziente/` | Placeholder only |
| `frontend/.../visualizza-piano/` | Placeholder only |

## Environment Variables Required

```
DB_HOST=
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=studio_medico
JWT_SECRET=        # min 32 chars, random
PORT=3000
```

No `.env.example` file currently exists — create one before onboarding new developers.

## Development Notes

- No DB schema SQL file exists in the repo — the database must be created manually.
- `dashboard-medico.ts` contains a hardcoded test login call: `authService.login('token-di-test-123', 'medico')` — remove before any real testing.
- Frontend components do not call the backend API yet; data is hardcoded in the dashboard.
- Tests exist structurally (Vitest config) but test files are empty/unused.
- No Docker setup; no CI/CD pipeline.
- RAG system started: `backend_AI/rag_system.py` + ChromaDB vector store (`backend_AI/rag_db/`). Express route `rag.routes.js` is wired into `server.js` but `ai.service.js` still needs to connect Express to the Python RAG backend.

## Priority Implementation Order

1. ~~Fix `VisitaModel` casing bug in `visite.controller.js`~~ **DONE**
2. **Fix login regression** — issue JWT and return `ruolo` in `/login` response
3. Implement `auth.middleware.js` (JWT verification)
4. Implement `role.guard.ts` (enforce medico/paziente separation)
5. Add CORS origin restriction + `helmet` + request size limit in `app.js`
6. Add `ruolo` enforcement on register endpoint (admin-only or remove from body)
7. Create `.env.example` and DB schema SQL file
8. Wire frontend components to real API (replace hardcoded data)
9. Implement login component
10. Build out placeholder views (scheda-paziente, piano-alimentare, visualizza-piano, dashboard-paziente)
11. Implement `ai.service.js` — connect Express to Python RAG backend (`backend_AI/rag_system.py`)
