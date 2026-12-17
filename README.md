# DevTrack — Developer Issue Tracking System

DevTrack is a MERN application for recording and tracking software development issues. A React single-page application communicates with an Express API backed by MongoDB. Authenticated team members can create, find, update, assign, comment on, and resolve issues.

> This README describes the implementation in this repository. The documented verification results are limited to tests and browser workflows that were actually run; see [Testing](#testing-and-verified-results).

## Problem statement

Engineering teams need a shared place to report defects and work requests, assign ownership, follow status, and discuss progress. DevTrack provides a single application for that workflow.

## Objectives

- Provide account registration and sign-in with token-protected API access.
- Store issues, comments, and user references in MongoDB.
- Let team members search, filter, paginate, assign, and discuss issues.
- Show live dashboard counts derived from stored issue records.
- Keep the interface responsive and expose clear loading, error, and empty states.

## Features

- Register and log in; persist the JWT in browser local storage and restore the session through `/api/auth/me`.
- Dashboard cards for total, open, in-progress, testing, resolved, critical, and high-priority issues, plus recent issues.
- Issue list search by title, status/priority/category/assignee filters, and page/limit pagination.
- Create and edit issues, view issue details, assign or unassign a user, and add/read comments.
- Delete an issue and its associated comments.
- Protected frontend routes and protected API routes; user directory returns selected public fields only.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Lucide React |
| Backend | Node.js (ES modules), Express 5, Mongoose 9 |
| Database | MongoDB / MongoDB Atlas |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` password hashing |
| Backend development and tests | Nodemon, Node.js built-in test runner |

## Architecture

The frontend uses a shared API client. In local development, Vite proxies `/api` requests to `http://localhost:5000`. The Express server applies CORS and JSON parsing, mounts routers, and sends errors through centralized not-found/error middleware. Routers use controllers, authentication middleware, and Mongoose models to access MongoDB.

```mermaid
flowchart LR
  subgraph Browser[Browser]
    UI[React pages and reusable components]
    Auth[AuthContext and protected routes]
    Client[API client<br/>Bearer JWT]
    UI --> Auth
    UI --> Client
    Auth --> Client
  end
  Client -->|/api requests; Vite proxy in dev| API[Express server]
  API --> CORS[CORS and JSON middleware]
  CORS --> Routes[API routers]
  Routes --> Protect[JWT authentication middleware]
  Protect --> Controllers[Controllers<br/>auth, users, issues, comments, dashboard]
  Controllers --> Models[Mongoose models<br/>User, Issue, Comment]
  Models --> Atlas[(MongoDB Atlas)]
  Controllers --> Errors[Central not-found and error handling]
  Errors --> Client
```

### Authentication flow

```mermaid
sequenceDiagram
  actor Member
  participant React as React app / API client
  participant Auth as Express auth routes
  participant User as User model
  participant JWT as JWT middleware
  participant API as Protected API route
  Member->>React: Register or submit credentials
  React->>Auth: POST /api/auth/register or /login
  Auth->>User: Validate account; hash/check password
  User-->>Auth: User record
  Auth-->>React: User-safe response and signed JWT (7-day expiry)
  React->>React: Store token in localStorage
  React->>Auth: GET /api/auth/me (Bearer token) on session restore
  React->>API: Protected request with Authorization: Bearer <token>
  API->>JWT: Verify signature and load current user
  JWT-->>API: Authorized request context
  API-->>React: Resource response
```

## Repository structure

```text
.
├── README.md
├── docs/
│   └── code0-activity-log.md
├── screenshots/
│   └── README.md                 # Manual screenshot checklist; images not yet supplied
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/                  # Shared fetch client and endpoint functions
│       ├── auth/                 # Auth context and session restoration
│       ├── components/           # App shell, UI primitives, route guards
│       └── pages/                # Auth, dashboard, issues, details, profile
└── server/
    ├── config/                   # MongoDB connection
    ├── controllers/              # Auth, users, issues, comments, dashboard
    ├── middleware/               # JWT, async wrapper, error handling
    ├── models/                   # User, Issue, Comment schemas
    ├── routes/                   # Express API routers
    ├── test/                     # Node test-runner model/route tests
    └── server.js                 # Express app and startup
```

## Data model

All three models use MongoDB ObjectIds and timestamps. `User` has `name`, normalized unique `email`, hashed `password`, and `role` (`Admin` or `Developer`). Its password field is excluded from queries by default. `Issue` has title, description, category (`Bug`, `Feature`, `Improvement`), priority (`Low`, `Medium`, `High`, `Critical`), status (`Open`, `In Progress`, `Testing`, `Resolved`), optional `assignedTo` reference to `User`, and required `createdBy` reference to `User`. `Comment` references an issue and author and stores comment text and its creation time.

Issue deletion also deletes comments associated with that issue in the controller. References are populated with selected user fields; passwords are not selected for API responses.

## Authentication and authorization

Registration validates required fields, email format, and an eight-character minimum password; duplicate email returns HTTP 409. Passwords are hashed with bcryptjs (12 rounds) by the User model. Login returns a signed JWT with a seven-day expiry and does not reveal whether the email or password was incorrect. Protected routes require `Authorization: Bearer <token>`. The frontend stores the token under `devtrack.token`; a rejected protected request clears the session. Registration currently assigns the `Developer` role; the code defines `Admin` and `Developer` roles and an admin middleware helper.

## API documentation

All API paths are prefixed with `/api`. Except for health, registration, and login, endpoints below require a bearer JWT. JSON request bodies use `Content-Type: application/json`.

| Method and path | Access | Request / query | Result |
| --- | --- | --- | --- |
| `GET /api/health` | Public | — | `success`, health message, and database connection state; 503 if DB is disconnected |
| `POST /api/auth/register` | Public | `{ "name", "email", "password" }` | 201 with token and safe user fields; duplicate email 409 |
| `POST /api/auth/login` | Public | `{ "email", "password" }` | 200 with token and safe user fields; invalid credentials 401 |
| `GET /api/auth/me` | Bearer JWT | — | Current safe user profile |
| `GET /api/users` | Bearer JWT | Optional `search` | Up to 100 safe user records (`name`, `email`, `role`, `createdAt`) for assignee selection |
| `GET /api/dashboard/stats` | Bearer JWT | — | `stats`: total/status/priority counts and five most recent issues |
| `POST /api/issues` | Bearer JWT | `{ "title", "description", "category", "priority?", "status?" }` | 201 with created issue; `createdBy` is authenticated user |
| `GET /api/issues` | Bearer JWT | `q`, `status`, `priority`, `category`, `assignedTo`, `page`, `limit` | Matching issues and `{ page, limit, total, pages }` pagination metadata |
| `GET /api/issues/:id` | Bearer JWT | Mongo ObjectId | One populated issue; invalid ID 400, missing issue 404 |
| `PUT /api/issues/:id` | Bearer JWT | One or more of `title`, `description`, `category`, `priority`, `status` | Updated issue; invalid/unsupported values return 400 |
| `DELETE /api/issues/:id` | Bearer JWT | Mongo ObjectId | Delete result and number of associated comments deleted |
| `PATCH /api/issues/:id/assign` | Bearer JWT | `{ "assignedTo": "<userId>" }` or `{ "assignedTo": null }` | Updated issue; invalid user ID 400, unknown assignee 404 |
| `POST /api/issues/:id/comments` | Bearer JWT | `{ "text": "..." }` | 201 with comment and safe author fields |
| `GET /api/issues/:id/comments` | Bearer JWT | Mongo ObjectId | Comments ordered oldest first; missing issue 404 |

Issue list `q` searches title case-insensitively. Pagination defaults to page 1 and 20 items; limit must be 1–100. Filter values must match the model enums. The current API requires authentication for workspace data but does not implement per-user issue ownership restrictions: authenticated members share the workspace issue list.

## Prerequisites

- Node.js 22.12 or newer (and npm), suitable for the Vite version in this project.
- A reachable MongoDB deployment, such as MongoDB Atlas, with a database user and network access configured.
- Git for cloning the repository.

## Environment configuration

Copy the examples to local environment files and supply your own values. Do not commit `.env` or `.env.local` files.

```powershell
Copy-Item server/.env.example server/.env
Copy-Item frontend/.env.example frontend/.env.local
```

Backend variables in `server/.env.example`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection URI; keep credentials private |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `PORT` | No | API port; defaults to `5000` |
| `CORS_ORIGIN` | No | Comma-separated allowed browser origins; cross-origin requests are denied when unset |

Frontend `VITE_API_BASE_URL` defaults to `/api`, which works with the Vite development proxy. Set it only when the API uses another base URL/path. Any `VITE_` value is included in browser code, so never put secrets there.

## Installation and running locally

Install dependencies in each app:

```powershell
cd server
npm install
Copy-Item .env.example .env   # only if the environment file does not exist yet
npm run dev
```

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend development server proxies `/api` to the backend at `http://localhost:5000`. Check `GET http://localhost:5000/api/health` for server/database health. For a production frontend bundle, run `npm run build` in `frontend/`; the current repository does not include a production hosting/deployment configuration.

## Testing and verified results

Backend tests use Node's built-in test runner:

```powershell
cd server
npm test
```

Frontend production compilation:

```powershell
cd frontend
npm run build
```

Recorded verification for the current implementation: backend suite **5 passed, 0 failed**; frontend Vite production build **passed**. A previous live-browser integration run reported passing registration/login, session persistence, issue CRUD/edit, assignment, comments, search/filters/pagination, deletion with comment cleanup, logout/protected navigation, and a mobile-width check. During that run, expected authorization/not-found responses appeared for deliberately invalid login, expired-session, and deleted-issue comment checks; there were no uncaught page errors or unexpected 5xx responses. The browser workflow was not rerun for this publication review, and it is not an automated test suite. Browser screenshots are not included yet; see [the screenshot checklist](screenshots/README.md).

## Screenshots

No screenshot assets are currently present. Capture genuine images from the running application using real persisted data, then add them under `screenshots/`. Do not use sample/mock UI as evidence. The exact capture checklist is in [screenshots/README.md](screenshots/README.md).

## Known limitations

- No automated React component or browser test suite is configured; the browser workflow was an ad hoc live verification.
- JWTs are stored in local storage, which is accessible to scripts running in the page origin.
- API access is authenticated, but issue-level role/ownership authorization is not implemented; workspace issues are shared among authenticated users.
- No password reset, email verification, user administration interface, or production deployment configuration is included.
- CORS must be explicitly configured for a separately hosted frontend; local development uses the Vite proxy.
- Screenshots and actual Code0 activity records still need to be supplied for assessment submission.

## Future improvements

- Add automated frontend component and end-to-end tests in CI.
- Define and enforce role-based permissions for issue changes and user administration.
- Consider a secure cookie-based token strategy and add token/session revocation support.
- Add password reset, email verification, and account management workflows.
- Add production deployment instructions, observability, and API schema generation.
- Capture reviewed screenshots and complete the Code0 activity log with verifiable details.

## Internship assessment documentation

The Code0 activity log is at [`docs/code0-activity-log.md`](docs/code0-activity-log.md). It intentionally contains placeholders because no verified Code0 activity evidence was available while preparing these materials.
