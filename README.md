# JobTrack: Job Application Tracker

JobTrack is a React/Vite and Express/MongoDB application for recording job applications, reviewing progress, and administering user accounts. It was made for the Frigga Cloud Software Developer Intern assessment.

## Features

- JWT sign-up and sign-in, with protected user and administrator routes.
- Create, list, update, delete, search, and filter job applications.
- Dashboard, analytics, light/dark themes, and responsive navigation.
- Administrator user listing, role changes, and user deletion safeguards.

## Setup (Windows PowerShell)

Prerequisites: Node.js 20.19+ and access to a MongoDB deployment.

```powershell
git clone <repository-url>
cd JobTrack
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
npm run setup
```

Set placeholders in `server/.env` with your own MongoDB URI and JWT secret. `client/.env` can use `VITE_API_URL=http://localhost:5000` for local development. Do not commit either `.env` file.

Start the application in two PowerShell windows:

```powershell
# Window 1
cd server
npm run dev

# Window 2
cd client
npm run dev
```

Open `http://localhost:5173`.

## Screenshot automation

```powershell
npm run setup
npm run screenshots
```

The screenshot command creates repeatable sample data only in a database whose name ends in `_demo`, starts temporary local API and Vite processes, captures every screen below, and stops those processes. It generates an ephemeral credential in memory; no credential is written or displayed. It also replaces only the content between the screenshot markers in this README.

## Project structure

```text
client/                         React 19 + Vite frontend
  src/components/               layout, forms, charts, route guards
  src/context/                  authentication, theme, toast state
  src/pages/                    auth, dashboard, applications, analytics, admin
  src/services/                 Axios API clients
server/                         Express API
  config/db.js                  MongoDB connection
  controllers/                  auth, application, admin handlers
  middleware/authMiddleware.js  JWT and role middleware
  models/                       User and Application schemas
  routes/                       API route definitions
  scripts/seedDemo.js           guarded screenshot sample-data seed
scripts/screenshots.mjs         one-command isolated capture runner
docs/screenshots/               generated screenshots
```

## Authentication flow

Registration and login validate input and hash passwords with bcrypt before storing users. The API signs a JWT containing the user ID and role, valid for one day. The client stores the token and user in local storage when “Remember me” is selected, otherwise session storage; Axios attaches it as `Authorization: Bearer <token>`. The `protect` middleware verifies the token and loads the user; admin routes additionally require the `admin` role. A protected request that receives `401` clears the browser session.

## API reference

Base URL: `http://localhost:5000`. Bodies and responses are JSON. Protected routes require `Authorization: Bearer <token>`.

| Method and path | Request | Success response and status | Error status codes |
|---|---|---|---|
| `GET /` | None | `200` `{ success, message, version }` | `404` for an unknown path |
| `POST /api/auth/register` | `{ name, email, password }` | `201` `{ success, message, token, user: { id, name, email, role } }` | `400` validation, `409` duplicate email, `500` registration failure |
| `POST /api/auth/login` | `{ email, password }` | `200` `{ success, message, token, user: { id, name, email, role } }` | `400` validation, `401` invalid credentials, `500` login failure |
| `GET /api/auth/me` | Bearer token | `200` `{ success, user: { id, name, email, role } }` | `401` missing, invalid, expired, or orphaned token |
| `GET /api/applications` | Bearer token; optional `status` and `search` query | `200` `{ success, count, applications }` | `401` authentication, `500` read failure |
| `POST /api/applications` | Bearer token; application fields including required `company` and `jobTitle` | `201` `{ success, message, application }` | `400` missing required fields, `401` authentication, `500` create failure |
| `PUT /api/applications/:id` | Bearer token; any allowed application fields | `200` `{ success, message, application }` | `400` invalid ID, invalid update, or schema error; `401` authentication; `404` absent/not-owned app |
| `DELETE /api/applications/:id` | Bearer token | `200` `{ success, message }` | `400` invalid ID, `401` authentication, `404` absent/not-owned app, `500` delete failure |
| `GET /api/admin/users` | Admin Bearer token | `200` `{ success, count, users }` | `401` authentication, `403` non-admin, `500` read failure |
| `PATCH /api/admin/users/:id/role` | Admin Bearer token; `{ role: "user" \| "admin" }` | `200` `{ success, message, user }` | `400` invalid ID/role or self-change, `401` authentication, `403` non-admin, `404` user missing, `500` update failure |
| `DELETE /api/admin/users/:id` | Admin Bearer token | `200` `{ success, message, deletedApplications }` | `400` invalid ID, self-delete, or target still admin; `401` authentication; `403` non-admin; `404` user missing; `500` delete failure |

Application `status` is one of `Applied`, `Shortlisted`, `Interview`, `Offered`, or `Rejected`. `jobType` is one of `Full-time`, `Part-time`, `Internship`, or `Contract`.

## Screenshots

<!-- SCREENSHOTS:START -->

Generated with `npm run screenshots` from isolated `*_demo` data.

| Screen | Image |
|---|---|
| Login | ![Login](docs/screenshots/01-login.png) |
| Dashboard (light) | ![Dashboard (light)](docs/screenshots/02-dashboard-light.png) |
| Dashboard (dark) | ![Dashboard (dark)](docs/screenshots/03-dashboard-dark.png) |
| Applications | ![Applications](docs/screenshots/04-applications.png) |
| Add application | ![Add application](docs/screenshots/05-add-application.png) |
| Analytics | ![Analytics](docs/screenshots/06-analytics.png) |
| Admin overview | ![Admin overview](docs/screenshots/07-admin-overview.png) |
| User management | ![User management](docs/screenshots/08-admin-users.png) |
| Mobile menu | ![Mobile menu](docs/screenshots/09-mobile.png) |

<!-- SCREENSHOTS:END -->

## Known limitations

- No automated test suite is configured; the server `test` script is only its generated placeholder.
- Application pagination, date-range filtering, and job-type filtering occur in the client after the application list is loaded.
- There is no email verification, password reset/change, refresh-token flow, rate limiting, or security-header middleware.
- CORS permits only the local Vite origin, and the project has no production deployment configuration.
- Analytics use each application's current status; there is no status-history model.

## Code0 usage

`docs/CODE0_USAGE.md` and `docs/code0/` document one completed Code0 VS Code extension activity: analysing the JWT authentication flow. They identify the task, evidence screenshots, `docs/ARCHITECTURE.md` as the output, and source/browser review as verification. The remaining activity rows are empty, and the architecture note contains placeholders, so this repository does not provide evidence for further completed Code0 activities.

Claude and Codex also helped with the project. This section intentionally makes no claim beyond the evidence in `docs/CODE0_USAGE.md` and `docs/code0/`.
