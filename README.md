# OWL DEE WAY — Frontend

The customer storefront and customer/admin dashboards for OWL DEE WAY. This folder is a standalone React single-page application with its own `package.json`, dependencies, environment, and Vite scripts.

## User-facing features

- Storefront home page, category/search results, product details, shop pages, and reviews.
- Shopping cart, COD checkout, customer order history, and order tracking timeline.
- Customer dashboard with order summaries, recent orders, and wishlist shortcuts.
- Account, wishlist, custom requests, and support pages.
- Protected admin workspace for OMS, products, hero carousel images, and notification settings.
- Responsive layouts, reusable components, location selection, and map-based browsing.
- Socket.IO in-app updates and Firebase Cloud Messaging push setup for admin devices.

## Technology

- React 18 and Vite
- React Router
- Redux Toolkit and React Redux
- Tailwind CSS
- Axios and Socket.IO Client
- Firebase Web SDK
- Leaflet and React Leaflet

## Prerequisites

- Node.js and npm compatible with the dependencies.
- The OWL DEE WAY backend running at the URL configured in `VITE_API_URL`.
- MongoDB available to the backend for database-backed features.

## Getting started

Run these commands from this `frontend` directory. Create `.env` only if it does not already exist so local settings are preserved:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

The app is served at `http://localhost:5173` by default. From the repository root, the equivalent commands are:

```powershell
npm install --prefix frontend
npm --prefix frontend run dev
```

Start the backend separately; setup instructions are in [`../backend/README.md`](../backend/README.md).

## Environment variables

Use `.env.example` as a template. Vite exposes variables prefixed with `VITE_` to browser code, so put only public client configuration in this file. Never add a Firebase service-account private key, database URI, JWT secret, or other server credential to the frontend.

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API base URL; defaults to `http://localhost:5000/api`. |
| `VITE_SOCKET_URL` | Backend Socket.IO origin; defaults to `http://localhost:5000`. |
| `VITE_FIREBASE_API_KEY` | Public Firebase Web app API key. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Web app auth domain. |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket configured for the Web app. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender ID. |
| `VITE_FIREBASE_APP_ID` | Firebase Web app ID. |
| `VITE_FIREBASE_MEASUREMENT_ID` | Optional Firebase app metadata; Analytics is not required for FCM. |
| `VITE_FIREBASE_VAPID_KEY` | Public Web Push certificate key from Firebase Console → Project settings → Cloud Messaging. |

Firebase Web app values and the VAPID **public** key are client configuration. The Firebase Admin service-account credentials must remain in the backend environment. After changing frontend environment variables, restart Vite; for deployment, rebuild the frontend.

## Application structure

```text
frontend/
├── public/
│   └── sw.js                 # Shared service worker, caching, and push handling
├── src/
│   ├── components/           # Shared storefront and dashboard components
│   ├── contexts/             # Admin FCM registration and notification state
│   ├── hooks/                # Shared hooks, including Socket.IO
│   ├── layouts/              # Storefront and dashboard layouts
│   ├── pages/                # Storefront, customer, and admin routes
│   ├── services/             # API and Firebase client setup
│   ├── store/                # Redux store and slices
│   ├── utils/                # Formatting and localization helpers
│   ├── App.jsx               # Application route definitions
│   └── main.jsx              # React, Redux, router, and service-worker setup
├── index.html
├── package.json
└── vite.config.js
```

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Storefront home page. |
| `/search`, `/category/:category` | Product search and category results. |
| `/product/:id`, `/shop/:id` | Product and shop details. |
| `/cart`, `/checkout` | Cart and cash-on-delivery checkout. |
| `/orders`, `/orders/:id` | Authenticated customer's orders and tracking. |
| `/account`, `/wishlist`, `/requests` | Account, saved products, and custom requests. |
| `/customer`, `/customer/orders`, `/customer/wishlist` | Customer dashboard, order list, and wishlist. |
| `/seller/*` | Legacy redirect to the account page. |
| `/admin`, `/admin/orders/*` | Admin overview, OMS list, and order details. |
| `/admin/products`, `/admin/hero` | Admin product and homepage hero-image management. |
| `/admin/notifications` | Admin FCM setup and device registration. |

Protected routes rely on the current authentication state and role. The API client reads the session JWT from browser storage and sends it as a Bearer token.

## Frontend architecture

| Area | Location | Responsibility |
| --- | --- | --- |
| Route composition | `src/App.jsx` | Customer and admin route definitions and access guards. |
| Shared UI | `src/components/` | Navigation, product cards, forms, feedback, and reusable widgets. |
| Page screens | `src/pages/` | Storefront, customer, account, order, and admin pages. |
| Layouts | `src/layouts/` | Storefront shell and dashboard navigation. |
| Global state | `src/store/` | Auth, cart, location, and UI Redux slices. |
| API client | `src/services/api.js` | Axios base URL, Bearer token, and normalized errors. |
| Real-time updates | `src/hooks/useSocket.js` | Socket.IO connection and notification events. |
| Push notifications | `src/contexts/AdminFcmContext.jsx`, `src/services/firebaseMessaging.js` | Admin permission, FID registration, token sync, and foreground messages. |
| Browser worker | `public/sw.js` | Service-worker caching, background push display, and notification clicks. |

The backend is the source of truth for products, orders, users, and notification records. The frontend calls its REST API; it does not connect directly to MongoDB.

## Push notifications

An authenticated admin enables notifications from **Admin → Notifications** on each browser/device. The frontend registers using Firebase's FID-based Web Messaging flow and synchronizes the device with admin-only backend endpoints.

- Foreground messages are displayed by the page.
- Background messages are handled by the shared `public/sw.js` worker.
- Clicking an order alert opens its admin order detail route.
- Production push requires HTTPS and an allowed browser notification permission. `localhost` is supported for local development.

Configure Firebase Admin credentials only in the backend. See [`../backend/README.md`](../backend/README.md) for Firebase setup and Android Chrome testing.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production bundle in `dist/`. |
| `npm run preview` | Preview the production bundle locally. |

Deploy the contents of `dist/` behind HTTPS and configure the host to serve `index.html` for client-side routes.
