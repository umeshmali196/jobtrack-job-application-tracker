# JobTrack: Job Application Tracker

JobTrack is a full-stack MERN web application that helps students and job seekers keep every job application in one place. Users record applications, move them through the hiring pipeline and review their progress on a dashboard. Administrators can view platform activity and manage users. Built for the **Frigga Cloud Software Developer Intern** technical assessment.

## Contents

1. [Features](#features)
2. [Technologies used](#technologies-used)
3. [Application architecture](#application-architecture)
4. [Setup and installation](#setup-and-installation)
5. [Running the application](#running-the-application)
6. [Screenshots](#screenshots)
7. [API reference](#api-reference)
8. [AI development experience: Code0](#ai-development-experience-code0)
9. [Known limitations](#known-limitations)

## Features

- JWT sign-up and sign-in, with protected user and administrator routes.
- Create, list, update, delete, search, and filter job applications.
- Dashboard, analytics, light/dark themes, and responsive navigation.
- Administrator user listing, role changes, and user deletion safeguards.
- Dashboard statistic cards and charts built from real application records.
- Passwords hashed with bcrypt; "Remember me" option at login.

## Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Recharts, Lucide React, plain CSS |
| Backend | Node.js, Express 5, express-validator |
| Database | MongoDB with Mongoose |
| Security | JSON Web Tokens, bcryptjs, CORS |
| Tools | Git, GitHub, VS Code with Code0, Puppeteer (screenshots) |

## Application architecture

```mermaid
flowchart LR
    UI["React app (localhost:5173)"] -->|"HTTP + JWT"| API["Express API (localhost:5000)"]
    API --> MW["Auth and role middleware"]
    MW --> C["Controllers"]
    C --> M["Mongoose models"]
    M --> DB[("MongoDB")]
```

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

### Authentication flow

Registration and login validate input and hash passwords with bcrypt before storing users. The API signs a JWT containing the user ID and role, valid for one day. The client stores the token and user in local storage when “Remember me” is selected, otherwise session storage; Axios attaches it as `Authorization: Bearer <token>`. The `protect` middleware verifies the token and loads the user; admin routes additionally require the `admin` role. A protected request that receives `401` clears the browser session.

## Setup and installation

Prerequisites: Node.js 20.19 or newer, Git, Google Chrome (for screenshots) and a MongoDB database.

```powershell
git clone https://github.com/umeshmali196/jobtrack-job-application-tracker.git
cd jobtrack-job-application-tracker
npm run setup
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Put your own `MONGODB_URI` and `JWT_SECRET` in `server/.env`. `client/.env` uses `VITE_API_URL=http://localhost:5000`. Never commit either file.

## Running the application

Open two PowerShell windows in the project folder.

```powershell
# Window 1: API
cd server
npm run dev
```

```powershell
# Window 2: web app
cd client
npm run dev
```

Open `http://localhost:5173` and register an account. To make it an administrator:

```powershell
cd server
node scripts/makeAdmin.js you@example.com
```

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

### Updating the screenshots

Stop the running servers, then:

```powershell
npm run screenshots
```

The screenshot command creates repeatable sample data only in a database whose name ends in `_demo`, starts temporary local API and Vite processes, captures every screen below, and stops those processes. It generates an ephemeral credential in memory; no credential is written or displayed. It also replaces only the content between the screenshot markers in this README.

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

## AI development experience: Code0

### How I used Code0

I installed the **Code0** extension in VS Code, opened the JobTrack repository and used it to study how authentication works across the frontend and backend. I worked on a separate branch so that `main` stayed safe, then merged the work through a pull request.

### Understanding the JWT authentication flow

**Goal:** understand how a user is registered, logged in and authorized in JobTrack.

**Steps I followed**

1. Installed the Code0 extension in VS Code.
2. Created the branch `code0/01-understand-auth`.
3. Asked Code0 to analyze the complete JWT authentication flow.
4. Reviewed the relevant source files.
5. Checked the browser's Local Storage and Network request headers.
6. Recorded the work in an architecture note and merged it with pull request #1.

**Parts of my project involved in this flow**

| Area | File | What it does |
|---|---|---|
| Register and login | `server/controllers/authController.js` | Hashes and compares passwords with bcrypt, creates a JWT valid for 1 day |
| Input validation | `server/routes/authRoutes.js` | Validates name, email and password |
| Route protection | `server/middleware/authMiddleware.js` | `protect` verifies the token, `authorizeRoles` checks the role |
| Token storage | `client/src/utils/storage.js` | Keeps the token in Local Storage or Session Storage |
| Sending the token | `client/src/services/api.js` | Adds `Authorization: Bearer <token>` and logs out on 401 |
| Session state | `client/src/context/AuthContext.jsx` | Handles login, logout and session restore |

**Other AI tools:** Claude and Codex also helped with the application code, screenshot automation and documentation.

## Known limitations

- No automated test suite is configured; the server `test` script is only its generated placeholder.
- Application pagination, date-range filtering, and job-type filtering occur in the client after the application list is loaded.
- There is no email verification, password reset/change, refresh-token flow, rate limiting, or security-header middleware.
- CORS permits only the local Vite origin, and the project has no production deployment configuration.
- Analytics use each application's current status; there is no status-history model.
