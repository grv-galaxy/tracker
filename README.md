# Portfolio Analytics System

A custom, privacy-focused analytics engine built to track engagement on your personal portfolio, completely replacing Google Analytics. This system consists of a lightweight vanilla JS tracker, a secure Node/Express API (designed for Hugging Face Spaces), MongoDB Atlas for storage, and a locked React admin dashboard (hosted on GitHub Pages).

## Architecture Overview

```
┌────────────────────┐        ┌──────────────────────────────┐
│  Your Portfolio    │        │  GitHub Pages (static)       │
│  (any host)        │        │  → Admin Dashboard (React)   │
│  <script tracker>  │        │  → Locked landing + login    │
└─────────┬──────────┘        └───────────────┬───────────────┘
          │                                   │ (HTTPS, JWT)
          ▼                                   ▼
┌───────────────────────────────────────────────────────────┐
│      Hugging Face Space (Docker, Node/Express API)        │
│  Public routes:  /api/analytics/track                     │
│                  /api/analytics/tracked-links (read-only) │
│  Admin routes:   /api/admin/login, /links, /stats, /pass  │
└───────────────────────────┬─────────────────────────────────┘
                            ▼
                ┌───────────────────────┐
                │  MongoDB Atlas (M0)   │
                │  VisitorAnalytics     │
                │  TrackedLinks         │
                │  AdminUser            │
                └───────────────────────┘
```

## Features

*   **Custom Vanilla JS Tracker:** A lightweight script (`tracker.js`) embedded in your portfolio to track page views, unique sessions, session durations, and outbound link clicks (specifically "Tracked Links").
*   **Locked Admin Dashboard:** A React-based single-page application. By default, it shows a locked public landing state. Authentication via a secure login form unlocks the full dashboard view.
*   **Comprehensive Analytics:** View total visits, unique visitors, average duration, and interactive charts (visits over time, top pages, traffic by country).
*   **Tracked Links Manager:** Manage specific links (e.g., resume downloads, GitHub clicks) to track their individual engagement.
*   **High Security:**
    *   Bcrypt-hashed passwords.
    *   Short-lived JWT (15 min) + httpOnly refresh cookie.
    *   Strict rate limiting and bot/user-agent filtering.
    *   CORS allow-lists.

## Structure

*   `admin-dashboard/`: The React-based admin dashboard frontend. Built with Vite, React Router, Recharts, and Tailwind CSS.
*   `backend/`: The Node/Express API backend. Designed to be containerized with Docker.

## Setup & Installation

### Backend (Node/Express API)

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment variables:
    *   Create a `.env` file (never commit this) with your MongoDB connection string (`MONGODB_URI`), a strong JWT secret (`JWT_SECRET`), and allowed origins.
4.  Run the server:
    ```bash
    npm start
    ```
    *Note: The server is configured to listen on port `7860` by default, to align with Hugging Face Spaces requirements.*

### Frontend (React Dashboard)

1.  Navigate to the frontend directory:
    ```bash
    cd admin-dashboard
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure the API endpoint:
    *   Ensure the dashboard points to your running backend API URL.
4.  Run the development server:
    ```bash
    npm run dev
    ```

## Deployment

This system is designed for a highly cost-effective, potentially free deployment stack:

1.  **Database:** MongoDB Atlas (M0 Free Tier). Ensure you create a dedicated database user with least-privilege access.
2.  **Backend:** Hugging Face Spaces (Docker SDK).
    *   Create a public Docker Space on Hugging Face.
    *   Set your environment variables (`MONGODB_URI`, `JWT_SECRET`, etc.) via Space Settings -> Repository secrets.
3.  **Frontend Dashboard:** GitHub Pages.
    *   Build the React app: `npm run build` inside `admin-dashboard`.
    *   Deploy the `dist/` directory to your repository's `gh-pages` branch. Configure the `base` path in `vite.config.js` if necessary.
4.  **Tracker Script:** Add the `<script>` tag pointing to your tracker logic (served from your backend or a CDN) into your portfolio's HTML.

## Security Considerations

Since the backend API and admin dashboard will be publicly reachable, several security measures are implemented:

*   **Strict Access Control:** All `/api/admin/*` routes are protected by authentication middleware. Without a valid JWT, they return a 401 Unauthorized status.
*   **Secure Auth Storage:** The dashboard stores the short-lived access token in memory (React state), relying on an `httpOnly`, `secure` refresh cookie to maintain sessions. It does not use `localStorage` for tokens.
*   **Password Management:** Changing the admin password requires the current password and instantly invalidates all existing active sessions by rotating the token version.
*   **Data Protection:** The public tracking endpoints only permit writing analytics data or reading public configuration (like active tracked links); they never expose statistics.

---
*For a full breakdown of the architecture, tasks, and design considerations, see `report.md`.*
