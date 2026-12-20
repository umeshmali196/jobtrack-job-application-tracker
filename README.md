# JobTrack: Job Application Tracker

A full-stack **MERN** web application that helps job seekers keep every application in one place, follow each stage of the hiring process, and see how their job search is going.

> Built for the **Frigga Cloud Labs – Software Developer Intern** technical assessment.

## Table of contents

1. [Problem and solution](#1-problem-and-solution)
2. [Features](#2-features)
3. [Technologies used](#3-technologies-used)
4. [Application architecture](#4-application-architecture)
5. [Setup and installation](#5-setup-and-installation)
6. [Running the application](#6-running-the-application)
7. [API reference](#7-api-reference)
8. [Screenshots and demo](#8-screenshots-and-demo)
9. [Testing and debugging](#9-testing-and-debugging)
10. [Known limitations](#10-known-limitations)
11. [AI development experience: Code0](#11-ai-development-experience-code0)
12. [Author](#12-author)

---

## 1. Problem and solution

**Problem.** Students and fresh graduates apply to dozens of companies. Details end up scattered across emails, spreadsheets and bookmarks, so it is easy to lose track of where each application stands, which ones need a follow-up, and how the search is actually going.

**Solution.** JobTrack gives every user a private workspace to record applications, move them through the hiring pipeline (Applied, Shortlisted, Interview, Offered, Rejected), search and filter them, and view live statistics and charts. Administrators get a platform-wide view and basic user management.

**Core user workflow**

1. Register or log in.
2. Add a job application (company, title, location, job type, salary, posting link, date, status, notes).
3. Update its status as the process moves forward.
4. Use search and filters to find applications; use the dashboard and analytics to review progress.

---

## 2. Features

### Authentication and security
- Registration and login with server-side validation (express-validator) and client-side validation
- Passwords hashed with **bcrypt** (cost factor 12); never returned by the API
- **JWT** authentication (tokens valid for 1 day) sent as `Authorization: Bearer <token>`
- "Remember me" option: token kept in `localStorage`, otherwise in `sessionStorage`
- Session restored after refresh by verifying the token with `GET /api/auth/me`
- Automatic logout when the server answers 401 (expired or invalid token)
- Protected routes on the frontend and role-based authorization on the backend (`user` and `admin`)

### Application management
- Create, view, edit and delete applications (delete requires confirmation)
- Fields: company, job title, location, job type, salary or package, job posting URL, applied date, status, notes
- Users can only see and change **their own** applications (ownership enforced in the controller)
- Toast notifications, loading skeletons and empty states

### Search and filtering
- Search by company, job title or location
- Filter by status, job type and applied-date range, with "Clear filters"
- Pagination (10 per page); the top-bar search opens Applications with the query applied

### Dashboard and analytics
- Six statistic cards (total, applied, shortlisted, interviews, offers, rejected) calculated from real records
- Charts (Recharts): monthly activity, status doughnut, pipeline, status distribution
- Analytics page: interview conversion, offer and rejection rates, job-type distribution, company-wise counts, 6 or 12 month range

### Administration (admin role only)
- Admin Overview: platform-wide users, applications, active applicants, activity and sign-up charts
- Users page: search and filter, change a user's role, delete a user together with their applications
- Safety rules enforced by the API: an admin cannot change or delete their own account, and an admin must be demoted before being deleted

### Interface
- Light and dark themes (saved in `localStorage`, applied before first paint)
- Responsive layout with a mobile navigation drawer; tables scroll inside their card on small screens
- Accessible labels, focus styles and keyboard support (Esc closes dialogs)

---

## 3. Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB (MongoDB Atlas or local) with Mongoose 9 |
| Backend | Node.js, Express 5, express-validator, jsonwebtoken, bcryptjs, cors, dotenv |
| Frontend | React 19, Vite 8, React Router 7, Axios, Recharts 3, Lucide React |
| Styling | Plain CSS with design tokens (CSS variables) for light and dark themes |
| Tooling | Git and GitHub, nodemon, Oxlint, VS Code with the **Code0** extension |

---

## 4. Application architecture

```
┌────────────────────┐   HTTPS/JSON    ┌───────────────────────┐    Mongoose    ┌──────────────┐
│  React SPA (Vite)  │ ──────────────► │  Express REST API     │ ─────────────► │   MongoDB    │
│  localhost:5173    │ ◄────────────── │  localhost:5000       │ ◄───────────── │  (Atlas)     │
└────────────────────┘  JWT in header  └───────────────────────┘                └──────────────┘
  Context: Auth, Theme, Toast            Routes → middleware → controllers → models
```

**Request flow.** A page calls a function in `services/`, which uses one shared Axios instance. A request interceptor attaches the JWT. On the server, `routes/` apply validation and the `protect` middleware (verifies the token and loads the user), `authorizeRoles("admin")` guards admin routes, and `controllers/` read or write data through Mongoose `models/`.

**Authentication flow**
1. `POST /api/auth/login` checks the password with bcrypt and returns a JWT (`generateToken` in `authController.js`, expiry 1 day).
2. The client stores the token and user (`jobtrack_token`, `jobtrack_user`) and sends the token on every request.
3. `protect` (`middleware/authMiddleware.js`) verifies the signature, loads the user from the database and attaches it to `req.user`. Missing or invalid tokens get 401; wrong role gets 403.
4. Logging out clears the stored token and user.

**Data models**

| Model | Fields |
|---|---|
| `User` | name, email (unique), password (hashed, hidden by default), role (`user` or `admin`), timestamps |
| `Application` | user (ref), company, jobTitle, location, jobType, salary, jobLink, appliedDate, status, notes, timestamps |

**Project structure**

```
JobTrack/
├── client/                      React frontend
│   └── src/
│       ├── components/          Sidebar, Navbar, modals, tables, charts/
│       ├── context/             AuthContext, ThemeContext, ToastContext
│       ├── hooks/               useApplications, useUsers, useChartTheme, useClickOutside
│       ├── pages/               Login, Register, Dashboard, Applications, Analytics,
│       │                        Profile, Settings, AdminOverview, AdminUsers
│       ├── services/            api (Axios), authService, applicationService, adminService
│       └── utils/               analytics, adminAnalytics, constants, errors, helpers, storage
├── server/                      Express backend
│   ├── config/db.js             MongoDB connection
│   ├── controllers/             authController, applicationController, adminController
│   ├── middleware/              authMiddleware (protect, authorizeRoles)
│   ├── models/                  User, Application
│   ├── routes/                  authRoutes, applicationRoutes, adminRoutes
│   ├── scripts/makeAdmin.js     promote an account to admin
│   └── server.js                app entry point
├── docs/                        ARCHITECTURE.md, CODE0_USAGE.md, code0/ and screenshots/
└── .code0/                      task notes written by the Code0 extension
```

---

## 5. Setup and installation

### Prerequisites
- **Node.js 20.19 or newer** (22 recommended) and npm
- **Git**
- A **MongoDB** database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or a local MongoDB server

### Steps (Windows PowerShell; the same commands work on macOS and Linux except `Copy-Item`, use `cp` there)

```powershell
# 1. Clone the repository
git clone https://github.com/umeshmali196/jobtrack-job-application-tracker.git
cd jobtrack-job-application-tracker

# 2. Backend dependencies and configuration
cd server
npm install
Copy-Item .env.example .env

# 3. Frontend dependencies and configuration
cd ..\client
npm install
Copy-Item .env.example .env
```

### Environment variables

`server/.env`

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/jobtrack` |
| `JWT_SECRET` | Long random string used to sign tokens | generate with the command below |
| `NODE_ENV` | `development` or `production` | `development` |

Generate a secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`client/.env`

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the API | `http://localhost:5000` |

> **Never commit a real `.env` file.** `.env` files are ignored by `.gitignore`; only the `.env.example` templates (placeholders only) are tracked.

If you use Atlas, add your IP address under **Network Access** and create a database user under **Database Access**.

---

## 6. Running the application

Open two terminals.

```powershell
# Terminal 1: backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2: frontend (http://localhost:5173)
cd client
npm run dev
```

Open **http://localhost:5173**, create an account and start adding applications.

### Create the first administrator

Nobody can become an admin from the website (by design). Register an account, then promote it:

```powershell
cd server
node scripts/makeAdmin.js you@example.com
```

Log out and log in again. An **Administration** section appears in the sidebar.

### Scripts

| Location | Command | Purpose |
|---|---|---|
| `server` | `npm run dev` | Start the API with auto-reload (nodemon) |
| `server` | `npm start` | Start the API with plain Node |
| `client` | `npm run dev` | Start the Vite dev server |
| `client` | `npm run build` | Production build into `client/dist` |
| `client` | `npm run preview` | Preview the production build |
| `client` | `npm run lint` | Lint with Oxlint |

---

## 7. API reference

Base URL: `http://localhost:5000`. All bodies and responses are JSON. Successful responses contain `"success": true`.
Validation failures return `400` with `{ "success": false, "errors": [{ "msg": "...", "path": "..." }] }`; other failures return `{ "success": false, "message": "..." }`.

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account. Body: `name`, `email`, `password` (min 8). Returns `token` and `user` |
| POST | `/api/auth/login` | Public | Log in. Body: `email`, `password`. Returns `token` and `user` |
| GET | `/api/auth/me` | Bearer token | Current user (`id`, `name`, `email`, `role`) |
| PUT | `/api/auth/me` | Bearer token | Update the logged-in user's name (2 to 50 characters). Email and role cannot be changed <!-- TODO: keep this row only after Activity 3 is merged into main, otherwise delete it --> |

### Applications

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/applications` | Bearer token | Create an application (`201`) |
| GET | `/api/applications` | Bearer token | List applications, newest first. Optional `?status=` and `?search=`. Admins receive everyone's |
| PUT | `/api/applications/:id` | Bearer token | Update an application you own (admins can update any) |
| DELETE | `/api/applications/:id` | Bearer token | Delete an application you own (admins can delete any) |

Allowed `status` values: `Applied`, `Shortlisted`, `Interview`, `Offered`, `Rejected`.
Allowed `jobType` values: `Full-time`, `Part-time`, `Internship`, `Contract`.

### Administration (admin role required, otherwise `403`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/users` | All users with their application counts |
| PATCH | `/api/admin/users/:id/role` | Body `{ "role": "user" or "admin" }`. Cannot target yourself |
| DELETE | `/api/admin/users/:id` | Delete a user and their applications. Cannot delete yourself or another admin |

---

## 8. Screenshots and demo

<!-- TODO: take these screenshots from your running app, save them in docs/screenshots/ with these names, then delete this comment and the TODO line below -->

**TODO: add screenshots and the demo link before submitting.**

**Demo video:** TODO: paste your 2 to 3 minute video link here (Google Drive "anyone with the link" or unlisted YouTube).

| Screen | Image |
|---|---|
| Login | ![Login](docs/screenshots/01-login.png) |
| Dashboard (light) | ![Dashboard light](docs/screenshots/02-dashboard-light.png) |
| Dashboard (dark) | ![Dashboard dark](docs/screenshots/03-dashboard-dark.png) |
| Applications with filters | ![Applications](docs/screenshots/04-applications.png) |
| Add / edit application | ![Add application](docs/screenshots/05-add-application.png) |
| Analytics | ![Analytics](docs/screenshots/06-analytics.png) |
| Admin overview | ![Admin overview](docs/screenshots/07-admin-overview.png) |
| User management | ![Admin users](docs/screenshots/08-admin-users.png) |
| Mobile view with menu drawer | ![Mobile](docs/screenshots/09-mobile.png) |

---

## 9. Testing and debugging

### Manual workflow checklist

Run through these after starting both servers. <!-- TODO: tick each box only after you have really tested it -->

- [ ] Register: valid account, short password, duplicate email, mismatched confirmation
- [ ] Login: correct and wrong credentials; session survives a page refresh; Remember me off clears on closing the tab
- [ ] Add an application with valid data and with missing required fields
- [ ] Edit an application and change its status; the dashboard numbers update
- [ ] Delete an application (confirmation dialog, Cancel and Confirm paths)
- [ ] Search and filters (status, job type, date range, Clear filters, no-match state)
- [ ] Dashboard and Analytics figures match the records in the list
- [ ] Dark and light themes persist after refresh
- [ ] A regular user is redirected away from `/admin` and receives `403` from `/api/admin/*`
- [ ] Admin: change a role, delete a user, protections against self-changes

### Automated tests

**TODO: update this section after Activities 4 and 5.** Example once tests exist:

```powershell
cd client
npm test
```

### Bugs found and fixed

**TODO: list the real bugs you found, for example the Activity 2 fix, with a one-line description each.**

---

## 10. Known limitations

- Conversion rates are based on each application's **current** status; there is no status history.
- The browser loads all of a user's applications and filters and paginates them client-side. That is fine for personal use but would need server-side pagination for very large datasets.
- No email verification, password reset or password change screen.
- The JWT is stored in `localStorage`/`sessionStorage` (exposed to XSS if the page were ever compromised); there are no refresh tokens.
- No notifications; the bell icon shows an empty state.
- The API does not yet use rate limiting or `helmet`.
- CORS allows only `http://localhost:5173`; change it before deploying.
- The app has not been deployed; it runs locally.
- Test coverage is limited (see [Testing](#9-testing-and-debugging)).

---

## 11. AI development experience: Code0

### Overview

The assessment requires the **Code0 VS Code extension**. I installed it, used it inside VS Code on this repository, and recorded each task with a branch, a pull request, screenshots and notes.

**Transparency:** the first version of the application (frontend and backend) was produced with the help of an AI assistant (Claude, by Anthropic). I then reviewed and tested it, and used Code0 for the activities below. Nothing in this section describes work that was not actually done with Code0.

**Where to find the evidence**

| Evidence | Location |
|---|---|
| Pull requests, one per activity | the repository's **Pull requests** tab |
| Step-by-step log | [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md) |
| Screenshots of prompts, answers and checks | [`docs/code0/`](docs/code0/) |
| Task notes written by the extension itself | [`.code0/tasks/`](.code0/tasks/) |

### Activities

| # | Category | Task | Pull request |
|---|---|---|---|
| 1 | Application understanding | Analysed the JWT authentication flow end to end | #1 |
| 2 | Debugging | TODO | TODO |
| 3 | API creation | Added a protected `PUT /api/auth/me` endpoint to update the user's name | TODO |
| 4 | TODO | TODO | TODO |
| 5 | TODO | TODO | TODO |

<!-- TODO: the assessment asks for 3 to 5 activities. Delete the rows you do not complete. -->

### Activity 1: Understanding the authentication flow

- **What I asked Code0:** to explain the JWT authentication flow across the backend and frontend, with file paths.
- **How it helped:** TODO (what it explained that was useful; one or two sentences in your own words).
- **What I independently verified:** I reviewed the source files it referred to and checked the browser's Local Storage and request headers. TODO: add the specifics you confirmed (for example the token expiry value and storage key) and anything Code0 got wrong or missed.
- **Final outcome:** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), a short architecture note about authentication. Evidence: `docs/code0/01-*`.

### Activity 2: TODO title

- **What I asked Code0:** TODO
- **How it helped:** TODO
- **What I independently verified:** TODO (the commands you ran and the results you saw)
- **Final outcome:** TODO

### Activity 3: Profile update endpoint

- **What I asked Code0:** to add a protected `PUT /api/auth/me` that updates only the user's name, validated to 2 to 50 characters with express-validator, returning the same shape as `GET /api/auth/me`.
- **How it helped:** TODO
- **What I independently verified:** TODO (for example: email and role in the body are ignored; no token gives 401; one-letter name gives 400; the change is visible in MongoDB)
- **Final outcome:** TODO

### Activity 4 and 5 (if completed)

TODO: use the same four headings for each activity.

---

## 12. Author

**Umesh Mahajan**: [GitHub @umeshmali196](https://github.com/umeshmali196)

Submitted for the Software Developer Intern technical assessment, Frigga Cloud Labs.
