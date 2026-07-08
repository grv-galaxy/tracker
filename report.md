# Portfolio Analytics System — Final Report & Task Breakdown

**Stack:** Vanilla JS tracker → Node/Express API (Hugging Face Spaces) →
MongoDB Atlas → Admin dashboard (GitHub Pages)

This report finalizes the architecture and breaks the whole build into small,
sequential subtasks you can check off one at a time.

---

## 1. Final Architecture

```
┌────────────────────┐        ┌──────────────────────────────┐
│  Your Portfolio     │        │  GitHub Pages (static)        │
│  (any host)         │        │  → Admin Dashboard (React)    │
│  <script tracker.js>│        │  → Locked landing + login     │
└─────────┬──────────┘        └───────────────┬───────────────┘
          │                                    │ (HTTPS, JWT)
          ▼                                    ▼
┌───────────────────────────────────────────────────────────┐
│      Hugging Face Space (Docker, Node/Express API)         │
│  Public routes:  /api/analytics/track                       │
│                  /api/analytics/tracked-links (read-only)   │
│  Admin routes:   /api/admin/login, /links, /stats, /password│
└───────────────────────────┬─────────────────────────────────┘
                             ▼
                 ┌───────────────────────┐
                 │  MongoDB Atlas (M0)    │
                 │  VisitorAnalytics      │
                 │  TrackedLinks          │
                 │  AdminUser             │
                 └───────────────────────┘
```

**Why this combination works:**
- GitHub Pages hosts only static files (HTML/JS/CSS) — perfect for the
  admin dashboard build output, free, and totally separate from your API.
- Hugging Face Spaces (Docker SDK) can run any Dockerized app, including a
  plain Node/Express server — not just ML demos. Free tier = CPU Basic
  (2 vCPU / 16GB RAM), which is far more than this needs.
- MongoDB Atlas free tier (M0, 512MB) is the most reliable always-free,
  managed database option, with built-in network/user-level security.

**Important free-tier caveat:** HF Spaces on the free CPU tier go to sleep
after ~48 hours of no traffic, and cold-start on the next request (a few
seconds delay, not data loss). For a personal portfolio this is usually
fine — but Section 7 gives you the option to prevent it.

---

## 2. The "Locked" Public Experience (what you specifically asked for)

When anyone (not you) opens the dashboard URL, they should **not** see any
stats — just a small public-facing page. Behavior to build:

1. **Public landing state** (default, no valid session):
   - Shows: project name, a one-line description ("A custom analytics
     engine I built to track engagement on my portfolio — no Google
     Analytics involved"), your name/GitHub link, and a **lock icon /
     "Admin Login" button**.
   - Shows **nothing** else — no charts, no numbers, no visitor data, not
     even placeholders with fake data.
2. **Clicking the lock** opens a login form (username + password).
3. **On successful login**, the app swaps to the full dashboard view (charts,
   tables, tracked-links manager) — driven entirely by whether a valid JWT
   is present, not by hiding elements with CSS (see Section 4 — this must be
   enforced server-side too, not just in the UI).
4. **On logout / token expiry**, the app automatically falls back to the
   locked landing state.

This is really an **auth-gated route**, not a visual trick — Section 4 covers
making sure the underlying data can't be reached even if someone bypasses
the UI.

---

## 3. Subtask Breakdown

### Phase A — Backend Foundation
- [ ] A1. Init Node/Express project, add `.gitignore`, basic folder structure.
- [ ] A2. Connect to MongoDB Atlas (create free cluster, get connection URI).
- [ ] A3. Build `VisitorAnalytics` schema (as previously defined).
- [ ] A4. Build `TrackedLink` schema.
- [ ] A5. Build `AdminUser` schema (username, passwordHash, failed attempts,
      lockedUntil).
- [ ] A6. Write a one-time seed script to create your admin account locally
      (never commit the plaintext password anywhere).

### Phase B — Public Tracking API
- [ ] B1. `POST /api/analytics/track` — accept + validate payload, upsert
      by `sessionId`.
- [ ] B2. `GET /api/analytics/tracked-links` — public, read-only, returns
      only `isActive` links (label + selector, nothing sensitive).
- [ ] B3. IP extraction (`x-forwarded-for` / `cf-connecting-ip`) + geolocation
      lookup + in-memory cache.
- [ ] B4. Discard raw IP immediately after resolving location.
- [ ] B5. Basic bot/user-agent filtering.

### Phase C — Admin Auth
- [ ] C1. `POST /api/admin/login` — bcrypt compare, JWT + refresh cookie,
      lockout after 5 failed attempts.
- [ ] C2. `authMiddleware` — verifies JWT on every `/api/admin/*` route.
- [ ] C3. `POST /api/admin/refresh` — rotates access token using refresh cookie.
- [ ] C4. `POST /api/admin/logout` — clears refresh cookie.
- [ ] C5. **`POST /api/admin/change-password`** (the feature you asked for)
      — requires current password + new password, re-hashes with bcrypt,
      invalidates existing refresh tokens so old sessions are logged out.

### Phase D — Admin Data & Links API
- [ ] D1. `GET/POST/PUT/DELETE /api/admin/links` — full CRUD for `TrackedLink`.
- [ ] D2. `GET /api/admin/stats/overview` — total visits, unique visitors,
      avg. duration, date-range filterable.
- [ ] D3. `GET /api/admin/stats/timeseries` — visits per day/week for charts.
- [ ] D4. `GET /api/admin/stats/top-pages`, `/top-referrers`, `/top-countries`.
- [ ] D5. `GET /api/admin/stats/link-clicks` — click counts per `TrackedLink`.
- [ ] D6. `GET /api/admin/sessions` — paginated recent sessions with detail view.

### Phase E — Frontend Tracker (`tracker.js`)
- [ ] E1. Session id + start time (sessionStorage-based).
- [ ] E2. Fetch active tracked-links list on load, cache in memory.
- [ ] E3. Delegated click listener matching tracked links + generic outbound
      links as fallback.
- [ ] E4. Heartbeat + `visibilitychange`/`pagehide` duration tracking.
- [ ] E5. `sendBeacon` with `fetch(keepalive)` fallback.
- [ ] E6. Wrap everything in try/catch — tracker must never break the portfolio.

### Phase F — Admin Dashboard (React, built for GitHub Pages)
- [ ] F1. Scaffold with Vite (`npm create vite@latest admin-dashboard -- --template react`).
- [ ] F2. Build the **locked landing page** (Section 2) as the default route.
- [ ] F3. Build login form → calls `/api/admin/login`, stores access token
      in memory (React state/context — **not** localStorage).
- [ ] F4. Build route guard: any dashboard route checks for a valid token
      (via a quick `/api/admin/refresh` call on app load) before rendering.
- [ ] F5. Build Overview page with KPI cards + charts (Section 6).
- [ ] F6. Build Tracked Links manager page (table + add/edit/delete form).
- [ ] F7. Build Sessions explorer page.
- [ ] F8. Build Settings page with **change password form**.
- [ ] F9. Configure Vite `base` path for GitHub Pages (`/repo-name/`) and set
      up the `gh-pages` deploy script.

### Phase G — Security Hardening (before any public deploy)
- [ ] G1. `helmet()`, strict CSP, HSTS.
- [ ] G2. `express-rate-limit`: strict on `/api/admin/login`, generous on
      `/api/analytics/track`.
- [ ] G3. CORS allow-lists: one for your portfolio origin (analytics routes),
      one for your GitHub Pages origin (admin routes).
- [ ] G4. Input validation with `zod`/`joi` on every route, public and admin.
- [ ] G5. Request size limits (`express.json({ limit: '10kb' })`).
- [ ] G6. `httpOnly`, `secure`, `sameSite: strict` refresh cookie.
- [ ] G7. Bcrypt cost factor ≥ 12; never log passwords or tokens.
- [ ] G8. Test: confirm every `/api/admin/*` route 401s without a token.
- [ ] G9. Test: confirm CORS rejects an unrecognized origin.
- [ ] G10. `npm audit` clean before deploy.

### Phase H — Deployment
- [ ] H1. Push backend to a Hugging Face Space (Docker SDK) — see Section 7.
- [ ] H2. Set all secrets (`JWT_SECRET`, `MONGODB_URI`, `ALLOWED_ORIGINS`) via
      HF Space's **Settings → Repository secrets** (never in code).
- [ ] H3. Deploy dashboard build to GitHub Pages via `gh-pages` branch or
      GitHub Actions workflow.
- [ ] H4. Add `<script>` tag for `tracker.js` (served from the HF Space) to
      your live portfolio site.
- [ ] H5. Smoke test end-to-end in production (Section 9).

---

## 4. Admin Auth + Password Change (detail)

**Login → JWT (15 min) + refresh cookie (7 days, httpOnly/secure).**
The dashboard keeps the access token only in React memory; on refresh/reload,
it silently calls `/api/admin/refresh` using the cookie to get a new one —
so nothing sensitive sits in `localStorage` where an XSS bug could read it.

**Change password endpoint** (`POST /api/admin/change-password`):
1. Requires a valid access token (must already be logged in).
2. Requires the **current password** as well as the new one — never allow a
   password reset from just a token, in case a token is ever leaked/stolen.
3. Enforce a minimum password policy (length ≥ 10, not the username, etc.)
   server-side, not just in the UI.
4. On success: re-hash with bcrypt, save, and invalidate all existing
   refresh tokens (e.g. by storing a `tokenVersion` number on `AdminUser`
   and bumping it — any refresh token issued before the bump stops working).
5. Respond with a success message and force the frontend to re-login.

**Server-side enforcement, not just UI hiding:** every stats/links endpoint
must independently check the JWT — the "locked landing page" is a UX nicety,
but the real protection is that `/api/admin/*` simply returns 401 without a
valid token, regardless of what the frontend shows.

---

## 5. Security Layer — High Priority Checklist

This is the most important section since the dashboard will be publicly
reachable on the internet. Treat every item as required, not optional:

**Transport & headers**
- [ ] Force HTTPS everywhere (GitHub Pages and HF Spaces both give you this
      by default).
- [ ] `helmet()` with a strict CSP on the dashboard (no inline scripts,
      no framing).

**Authentication**
- [ ] Bcrypt-hashed passwords (cost ≥ 12), never plaintext, never logged.
- [ ] Short-lived JWT (15 min) + httpOnly refresh cookie (never localStorage).
- [ ] Account lockout after 5 failed logins, cooldown 15 min.
- [ ] `tokenVersion` bump on password change to kill old sessions instantly.

**Access control**
- [ ] Every admin route behind auth middleware — no exceptions, tested.
- [ ] Public routes (`track`, `tracked-links`) can only ever *write*
      analytics or *read* the link list — never expose stats or user data.

**Input & injection safety**
- [ ] Schema-validate every request body (`zod`/`joi`).
- [ ] Reject unexpected object shapes in fields expected to be plain strings
      (blocks NoSQL operator injection like `{"$ne": null}`).
- [ ] Sanitize any text shown back in the dashboard (link labels, click
      text) to prevent stored XSS.

**Abuse protection**
- [ ] Rate limit login (strict) and tracking endpoint (generous but capped).
- [ ] Bot/user-agent filtering on the tracking endpoint.
- [ ] Two separate CORS allow-lists (portfolio origin vs. dashboard origin).
- [ ] Request body size limits.

**Secrets**
- [ ] All secrets via HF Space secret manager / environment variables.
- [ ] Strong random `JWT_SECRET` (32+ bytes).
- [ ] Separate secrets for local dev vs. production.

**Monitoring**
- [ ] Log failed logins + rate-limit hits.
- [ ] Optional: notify yourself (email/webhook) on repeated failed admin
      login attempts from one IP.

---

## 6. Modern Dashboard UI — Design Guidance

Goal: make it look like a real analytics SaaS product, not a plain admin
CRUD panel.

**Layout**
- Dark-mode-first theme (common for analytics dashboards — Vercel/Linear
  style), with a light-mode toggle if you want to show both skills.
- Left sidebar nav (Overview / Tracked Links / Sessions / Settings), top bar
  with a date-range picker.
- KPI summary cards at the top: Total Visits, Unique Visitors, Avg. Session
  Duration, Bounce Rate — each with a small trend arrow (▲/▼ vs. previous period).

**Charts (use `recharts` or `chart.js`)**
- **Line/area chart** — visits over time (the main "growth" chart you asked
  for; shade the area under the line for a modern look).
- **Bar chart** — top pages and top tracked-link clicks.
- **Donut/pie chart** — traffic by country or device type.
- **Horizontal bar list** — top referrers, with favicon/domain shown.
- Animate chart entry (recharts/chart.js support this out of the box) —
  small touch that makes it feel polished.

**Tracked Links manager**
- Card-based or table layout, each link showing: label, type badge, active
  toggle switch, click count (mini sparkline if you want to go further),
  edit/delete icons.

**Micro-interactions**
- Skeleton loaders while data fetches (not a blank screen or plain spinner).
- Toast notifications for actions (link added, password changed, etc.).
- Subtle hover states and transitions (Tailwind's `transition` utilities are
  enough — no need for a heavy animation library).

**Component/library suggestions**
- Tailwind CSS for styling.
- `recharts` for charts (composes naturally with React).
- `lucide-react` for icons (lock icon for the landing gate, etc.).
- `react-hot-toast` or similar for notifications.

---

## 7. Hosting Setup — Step by Step

### 7.1 Database — MongoDB Atlas (free, protected)
1. Create a free cluster (M0 tier).
2. Create a **dedicated database user** (not the Atlas account owner) with
   read/write scoped only to this project's database.
3. Network Access → restrict by IP where possible; if using a Space with a
   dynamic IP, allow `0.0.0.0/0` **only** if your DB user password is strong
   and unique, and rely on the app-level auth layer as the real gate.
4. Copy the connection string into your HF Space secrets as `MONGODB_URI`.

### 7.2 Backend — Hugging Face Spaces (Docker SDK)
1. Create a new Space → SDK: **Docker** → visibility: Public (needed so your
   portfolio and dashboard can reach it) → hardware: default **CPU Basic** (free).
2. Add a `Dockerfile`:
   ```dockerfile
   FROM node:22-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install --production
   COPY . .
   EXPOSE 7860
   CMD ["node", "server.js"]
   ```
   Important: HF Spaces require your app to **listen on port 7860** — this
   isn't configurable, so set `PORT=7860` in `server.js`.
3. Add a `README.md` with the required YAML front matter HF expects:
   ```yaml
   ---
   title: Portfolio Analytics API
   emoji: 📊
   colorFrom: blue
   colorTo: gray
   sdk: docker
   pinned: false
   ---
   ```
4. Add all secrets (`JWT_SECRET`, `MONGODB_URI`, `ALLOWED_ORIGINS`) under
   **Space Settings → Repository secrets** — never commit a `.env` file.
5. Push your code (Spaces are git repos — `git push` triggers an automatic
   rebuild + redeploy).
6. **Sleep behavior:** free CPU Spaces sleep after ~48h of no traffic and
   cold-start (a few seconds) on the next request. For a personal analytics
   API this is generally fine, but if you want it always warm, add a small
   scheduled **GitHub Actions** workflow that pings your Space's health
   endpoint every ~30 minutes (free on GitHub's free tier).

### 7.3 Frontend Dashboard — GitHub Pages
1. Build the dashboard: `npm run build` (Vite outputs to `dist/`).
2. Set `base: '/your-repo-name/'` in `vite.config.js` (required for project
   pages, i.e. `username.github.io/repo-name`).
3. Deploy via the `gh-pages` npm package, or a GitHub Actions workflow that
   builds and pushes `dist/` to the `gh-pages` branch on every push to `main`.
4. In repo Settings → Pages, set the source to the `gh-pages` branch.
5. Your dashboard is now live at `https://<username>.github.io/<repo>/`.

### 7.4 Wiring it together
- In the dashboard's API client, point requests at your HF Space URL
  (`https://<your-space>.hf.space/api/admin/...`).
- In the Space's CORS config, allow the exact GitHub Pages origin
  (`https://<username>.github.io`) for admin routes, and your portfolio's
  domain for tracking routes.
- In your portfolio's HTML, point `tracker.js`'s `data-endpoint` at
  `https://<your-space>.hf.space/api/analytics/track`.

---

## 8. Final Pre-Launch Security Checklist

- [ ] No secrets committed to any git repo (check with `git log -p` or
      a secrets scanner before making repos public).
- [ ] Admin login rate-limited and lockout-protected.
- [ ] Every `/api/admin/*` route confirmed to 401 without a token.
- [ ] CORS confirmed to reject unknown origins.
- [ ] Password change flow tested (old sessions actually invalidated).
- [ ] Locked landing page shows **zero** real data to an unauthenticated visitor.
- [ ] MongoDB Atlas user is least-privilege, not the cluster admin.
- [ ] `npm audit` clean on both frontend and backend.

---

## 9. End-to-End Smoke Test (after deploying)

1. Visit the dashboard URL logged out → confirm only the locked landing
   page + login button appear, no data anywhere in the page source/network tab.
2. Log in → confirm charts and tables load.
3. Add a new Tracked Link (e.g. your resume button).
4. Visit your live portfolio, click that button.
5. Return to the dashboard → confirm the click appears (may take a few
   seconds if the Space had to wake from sleep).
6. Change your password → log out → confirm the old password no longer works
   and old refresh tokens are rejected.
7. Try hitting an admin API route directly with curl (no token) → confirm 401.

---

## 10. Optional Extras (post-launch)

- Real-time "visitors online now" via WebSockets/SSE on the Overview page.
- Email/webhook alert when a key tracked link (e.g. resume) is clicked.
- CSV export of analytics data from the dashboard.
- Scheduled data retention job — auto-delete sessions older than 90 days.
- 2FA (TOTP) on the admin login, since it's the single gate to everything.
- GitHub Actions keep-alive ping for the HF Space (Section 7.2).
