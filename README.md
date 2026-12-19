# PricePulse — Amazon Price Tracker (MERN Stack)

PricePulse is a full-stack **MERN** web application that lets users track live Amazon product prices, monitor historical price snapshots (`currentPrice`, `lowestPrice`, `highestPrice`), and see visual alerts when a product's price drops to or below their target price.

---

## Problem Statement

Online shoppers frequently see inflated original prices and misleading discount labels without knowing how an item's price has actually moved over time. Manually checking Amazon product pages is slow and inconvenient.

**PricePulse** solves this by:
- Extracting and normalizing clean Amazon **ASINs** from product URLs.
- Fetching **live product titles, images, and prices** using the **Firecrawl v2 Scrape API**.
- Saving user-scoped watchlists and timestamped **`priceHistory`** snapshots in **MongoDB Atlas**.
- Highlighting tracked items automatically when `currentPrice <= targetPrice`.

---

## Features & Functionality

1. **Landing Page (`/`)**
   - Light-theme UI featuring an interactive 30-day sample price sparkline preview and feature overview.
   - Amazon URL validation bar that detects `/dp/ASIN` links and carries the URL into Signup or Dashboard.

2. **Authentication (`/signup`, `/login`)**
   - User registration and login backed by Express + MongoDB with `bcryptjs` password hashing and JWT (`jsonwebtoken`) authentication.
   - Protected `/dashboard` route and `/api/products` endpoints, session persistence via `GET /api/auth/me`, and a 1-click Demo Account option.

3. **Watchlist Dashboard (`/dashboard`)**
   - Edge-to-edge workspace with sidebar navigation (**All Tracked** / **Target Alerts**), KPI summary cards, empty-state UI, and search by product title or ASIN.
   - **Track Product (`POST /api/products`):** Validates `amazon.in` / `amazon.com` URLs, extracts the 10-character ASIN, prevents duplicate tracking per user (`409`), fetches live price via Firecrawl (`maxAge: 0`), and stores the product in MongoDB.
   - **Refresh Price (`POST /api/products/:id/refresh`):** Re-scrapes the live price from Amazon, updates `lowestPrice` / `highestPrice`, and appends a timestamped entry to `priceHistory`.
   - **Price History Modal:** Displays lowest, current, and highest seen prices along with all recorded price snapshots.
   - **Remove Tracking (`DELETE /api/products/:id`):** Deletes the tracked product after verifying user ownership.

---

## Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, React Router (`react-router-dom`), Lucide Icons (`lucide-react`), Custom CSS, Webpack 5 + Babel |
| **Backend** | Node.js, Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas (`pricepulse` database) |
| **Scraping API** | Firecrawl v2 Scrape API (`https://api.firecrawl.dev/v2/scrape`) |

---

## Application Architecture

### Folder Structure

```text
pricepulse/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection (with SRV DNS handling)
│   ├── controllers/
│   │   ├── authController.js       # register, login, getMe
│   │   └── productController.js    # getMyProducts, trackProduct, refreshProductPrice, removeTrackedProduct
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT Bearer verification (protect)
│   │   └── errorHandler.js       # Centralized 400 / 401 / 404 / 409 / 500 error responses
│   ├── models/
│   │   ├── User.js                 # User schema + pre-save bcryptjs hash hook
│   │   └── Product.js              # Product schema + priceHistory + { user, asin } unique index
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth/*
│   │   └── productRoutes.js        # /api/products/* (protected)
│   ├── services/
│   │   └── firecrawlService.js     # Amazon URL/ASIN parser + Firecrawl v2 structured scraper
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Auth state, token persistence, login/signup/demo
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   ├── services/
│   │   │   └── api.js              # Centralized fetch wrapper with JWT & error handling
│   │   ├── App.jsx                 # Route definitions & Protected/Guest route guards
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── webpack.config.cjs
├── demo/
│   ├── 1.png                       # Landing Page screenshot
│   ├── 2.png                       # Login Page screenshot
│   └── 3.png                       # Dashboard screenshot
├── .gitignore
└── README.md
```

### Backend API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/products` | Bearer JWT | List all tracked products for logged-in user |
| `POST` | `/api/products` | Bearer JWT | Validate Amazon URL, scrape live price via Firecrawl & save |
| `POST` | `/api/products/:id/refresh` | Bearer JWT | Re-scrape live price and append to `priceHistory` |
| `DELETE` | `/api/products/:id` | Bearer JWT | Delete a tracked product owned by the user |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended; tested on Node v24)
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Firecrawl API Key** ([firecrawl.dev](https://www.firecrawl.dev/))

### 1. Clone the Repository
```bash
git clone <your-public-repo-url>
cd <your-repo-folder>
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (see `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pricepulse?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
FIRECRAWL_API_KEY=your_firecrawl_api_key
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

---

## Instructions to Run the Application

Open two terminals from the project root:

**Terminal 1 — Backend (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```
You should see `Server running on http://localhost:5000` and `MongoDB connected: ... (DB: pricepulse)`.

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Screenshots

### 1. Landing Page
![Landing Page](demo/1.png)

### 2. Login Page
![Login Page](demo/2.png)

### 3. Dashboard & Watchlist
![Dashboard](demo/3.png)

---

## Testing, Debugging & Known Limitations

### Verified Workflows & API Checks
- **Authentication Flow:** Verified registration (`201`), duplicate email rejection (`409`), invalid credential rejection (`401`), and automatic session restoration on refresh (`GET /api/auth/me`).
- **URL Validation & Deduplication:** Verified rejection of invalid URLs, non-Amazon domains, and missing `/dp/ASIN` paths (`400`), plus compound-index duplicate protection per user (`409`).
- **Live Scraping & Database Persistence:** Tested live `amazon.in` price extraction via Firecrawl (`maxAge: 0`, `IN` localization), initial snapshot creation in MongoDB, price refresh appends, and user-scoped deletes.

### Bugs Encountered & Fixed
1. **MongoDB Atlas `querySrv ECONNREFUSED` & Default `test` Database:** Local ISP DNS refused SRV lookups and omitted DB names defaulted to `test`. Fixed in `backend/config/db.js` using `dns.setServers(["8.8.8.8", "1.1.1.1"])` for `mongodb+srv://` URIs and explicitly passing `{ dbName: "pricepulse" }`.
2. **Windows Application Control Blocking Native `.node` Binaries:** Replaced native bindings (`bcrypt`, Vite native binaries) with pure-JavaScript packages (`bcryptjs`, Webpack 5 + Babel) and added `type: "javascript/auto"` in `webpack.config.cjs` so `.js` ES modules compile cleanly under Node 24.

### Known Limitations
- **Manual Price Refresh:** Prices update on creation and when clicking **Refresh**; no background cron scheduler is running yet.
- **Shortened Links Not Expanded:** Short Amazon links (`amzn.in/...`) are not resolved via redirects; full `amazon.in/dp/ASIN` or `amazon.com/dp/ASIN` URLs are required.
- **Scraping Variability:** Live price fetching depends on Firecrawl API availability and Amazon anti-bot behavior; occasional blocked pages return a `502` error.
- **In-App Alerts Only:** Target-price alerts appear as badges and filtered views inside the dashboard rather than sending external emails.

---

## AI Development Experience (Code0 VS Code Extension)

During development, I set up the **[Code0 (CodeZero) VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** with an OpenRouter provider and indexed the repository to assist with code review, error handling, and frontend/backend refinements.

### Specific Tasks Where Code0 Was Used

1. **Mongoose Schema & Index Design (`Product.js` & `User.js`)**
   - **How Code0 helped:** Reviewed the data models and suggested a compound unique index `{ user: 1, asin: 1 }` on `Product` (instead of a globally unique `asin`) and `select: false` on `User.password`.
   - **Independently verified:** Tested two separate user accounts tracking the same Amazon ASIN independently while confirming duplicate additions by the same user return `409 Conflict`.
   - **Outcome:** Clean multi-user isolation without exposing password hashes in API payloads.

2. **Centralized Express Error Handling (`errorHandler.js`)**
   - **How Code0 helped:** Helped structure centralized middleware mapping Mongoose `ValidationError`, `CastError`, duplicate keys (`11000`), and JWT errors into uniform `{ success: false, message }` JSON responses.
   - **Independently verified:** Tested malformed ObjectIds, duplicate signups, and missing Bearer tokens to verify exact `400`, `409`, and `401` responses.
   - **Outcome:** Consistent API error formatting across all routes without duplicated controller logic.

3. **Amazon URL Parser & Firecrawl Response Handling (`firecrawlService.js`)**
   - **How Code0 helped:** Assisted with URL sanitization, extracting numeric prices safely when formatted with currency symbols/commas, and adding `AbortSignal.timeout`.
   - **Independently verified:** Tested `amazon.in` links containing tracking query strings (`?ref=...&keywords=...`) and confirmed normalized `https://www.amazon.in/dp/<ASIN>` storage with live INR pricing.
   - **Outcome:** Reliable live price parsing and clear `502` error reporting if a scrape fails.

4. **Dashboard Per-Card Loading States (`DashboardPage.jsx`)**
   - **How Code0 helped:** Reviewed async state handling for `Refresh` and `Delete` actions and suggested tracking `refreshingId` / `deletingId` per card instead of a global loading flag.
   - **Independently verified:** Tested live refreshes in the browser Network tab to confirm only the active card locks and `priceHistory` updates immediately in both the card and History modal.
   - **Outcome:** Smooth, non-blocking UI during 3–6 second Firecrawl scrapes.