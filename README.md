# MERN Eats — Frontend

A responsive food ordering and restaurant management application built with React and TypeScript. MERN Eats brings the customer and restaurant owner experiences together in a single interface: discover restaurants, build a cart, pay through Stripe, track orders, and manage a restaurant's menu and incoming orders.

This repository contains the frontend, maintained and modernized in 2026. The backend is a separate Express / MongoDB REST API. The application interface is in French; this documentation is in English.

**Live demo:** [MERN Eats](https://mern-eats-frontend.onrender.com) · **Backend health:** [API health](https://mern-eats-backend.onrender.com/health)

> Portfolio project. The payment integration is intended for demonstration and testing; use Stripe test mode and do not enter real card details into a test checkout.

## Features

### Customer experience

- Browse restaurants by city, with normalized search and typo tolerance provided by the API.
- Filter by cuisine, search by restaurant name or cuisine, sort results and navigate paginated listings.
- View restaurant details, menus, delivery prices and estimated delivery times.
- Build a restaurant-specific cart with quantity controls and a price summary.
- Sign in with Auth0, including Google authentication and email verification for applicable accounts.
- Manage a profile and use saved delivery details to prefill the checkout form.
- Complete payment on Stripe's hosted Checkout page.
- Track order progress and browse paginated order history, with automatic status updates.

### Restaurant management

- Create and edit a restaurant, its location, cuisines, menu and delivery information.
- Upload or replace restaurant images and display the saved Cloudinary image immediately after confirmation.
- Receive paid customer orders through an automatically refreshed management dashboard.
- Advance orders through preparation, delivery and completion, subject to server-side transition rules.
- See a live-updating orange notification badge in the desktop and mobile navigation for paid orders awaiting acceptance.

The notification count is derived from server data rather than maintained as independent UI state. Opening the dashboard does not clear a pending order; accepting it does. The badge disappears when no orders remain awaiting acceptance.

## Technology stack

| Area               | Technology                                         |
| ------------------ | -------------------------------------------------- |
| Application        | React 18, TypeScript                               |
| Build tool         | Vite                                               |
| Routing            | React Router                                       |
| Server state       | React Query (v3)                                   |
| Forms              | React Hook Form, Zod                               |
| UI                 | Tailwind CSS, shadcn/ui-style components, Radix UI |
| Icons and feedback | Lucide React, Sonner                               |
| Authentication     | Auth0 React SDK                                    |
| Payments           | Stripe-hosted Checkout via the backend             |
| Hosting            | Render static site                                 |

See `package.json` and `package-lock.json` for the precise dependency versions. The application has been developed and deployed using Node.js 24.

## Architecture

```mermaid
flowchart TD
    Browser[React application] --> Router[React Router]
    Router --> Pages[Pages and layouts]
    Pages --> Components[Reusable UI and forms]
    Forms[React Hook Form and Zod] --> Components
    Pages --> Hooks[API hooks / React Query]
    Components --> Hooks
    Auth0[Auth0 React SDK] -->|Access token| Hooks
    Hooks -->|REST requests| API[Express backend]
    API -->|Checkout URL| Browser
    Browser -->|Redirect| Stripe[Stripe Checkout]
    API -->|Confirmed orders and media URLs| Hooks
```

The source is organized around reusable components, route-level pages, form schemas and API hooks:

```text
src/
├── api/          # API hooks and React Query integration
├── assets/       # Application images and static assets
├── auth/         # Auth0 provider and protected routes
├── components/   # Navigation, cart, order cards and reusable UI
│   └── ui/       # Shared interface primitives
├── config/       # Cuisine options and order status configuration
├── forms/        # Restaurant management and user profile forms
├── hooks/        # Shared application behavior
├── layouts/      # Responsive page layouts
├── pages/        # Route-level screens
└── types/        # API contracts and TypeScript types
```

## Server state and notifications

React Query is the frontend's source of server state. Authenticated queries are scoped by the Auth0 subject to avoid mixing data between accounts. Requests are enabled only when their authentication and resource prerequisites are met. Mutation callbacks update or invalidate the relevant cache entries after server confirmation, and notifications are triggered from those callbacks rather than from component rendering.

Customer order history refreshes periodically. Restaurant orders are polled every ten seconds while the relevant navigation or management view is mounted and the browser is active; background polling is disabled for this restaurant query. Returning to the window can refresh stale data. This provides near-real-time feedback without a persistent WebSocket connection.

```mermaid
flowchart LR
    API[Paid orders from API] --> Cache[React Query cache]
    Cache --> Dashboard[Restaurant dashboard]
    Cache --> Count[Count orders with paid status]
    Count --> Desktop[Desktop notification badge]
    Count --> Mobile[Mobile notification badge]
    Dashboard -->|Accept order| PATCH[Status mutation]
    PATCH -->|Server confirms| Cache
```

Both navigation variants receive the same derived counter from the Header. The dashboard shares the orders query key; it does not maintain a second independent order status. A successful acceptance updates the cache and decreases the badge without waiting for the next polling interval.

## Authentication and session handling

The Auth0 React SDK handles login, access tokens and refresh tokens. Protected pages require authentication and API requests include a Bearer access token. The post-login flow provisions the local account and handles the verified-email requirement before completing navigation.

The shared application logout hook clears React Query data and temporary checkout/cart entries before redirecting to the current frontend origin. Desktop and mobile navigation use the same logout behavior.

The application uses Auth0's local-storage token cache configuration. Browser storage must not be treated as a security boundary: protecting against script injection and enforcing authorization on the API remain essential. No backend secrets are required by the frontend.

## Checkout and order tracking

The cart is stored in `sessionStorage` on a per-restaurant basis, which preserves it during navigation in the same browser tab. It is a temporary UI convenience, not an authoritative source of prices or ownership.

The checkout request provides item IDs, quantities and delivery information. The API retrieves the actual restaurant prices, computes the amount and returns a Stripe Checkout URL. Payment takes place on Stripe, not inside the React application.

After returning from Checkout, the application checks the associated order through the API. Pending checkout information is used to clear the matching cart only after payment is confirmed, while preserving a cart that has been changed in the meantime. A successful redirect alone does not establish that a payment was completed.

The customer can track the order through the following stages:

| API status         | Meaning                              |
| ------------------ | ------------------------------------ |
| `commandée`        | Order created; payment pending       |
| `réglée`           | Paid; awaiting restaurant acceptance |
| `enCours`          | Being prepared                       |
| `livraisonEnRoute` | Out for delivery                     |
| `livrée`           | Delivered                            |

The restaurant interface only offers valid forward transitions and disables completed orders. The API independently enforces the same business rules, even if a request bypasses the interface.

## Form validation and user experience

React Hook Form and Zod handle the user profile and restaurant management forms. Initial values are explicitly defined to avoid uncontrolled-to-controlled input warnings, including when a newly created account has no address yet.

The restaurant form supports dynamic menu items, preserves existing item identifiers, converts euro values to integer cents for API requests and checks the selected image's declared type and size. Profile validation trims required fields and supports international postal codes as strings.

Image selection is reset after a successful save, preventing ordinary restaurant edits from uploading the previous file again. The saved URL returned by the API is used to update the visible image.

Frontend validation improves usability, but authentication, resource ownership, pricing, image validation and payment confirmation are always enforced by the backend.

## Local development

### Prerequisites

- Node.js 24 and npm.
- The MERN Eats backend running locally or a compatible hosted API.
- An Auth0 Single Page Application and API configured for this frontend.

Clone this repository, install the locked dependencies and copy `.env.example` to `.env`:

```bash
npm ci --include=dev
```

Configure your environment variables using your own Auth0 tenant:

| Variable                  | Example / purpose                                      |
| ------------------------- | ------------------------------------------------------ |
| `VITE_API_BASE_URL`       | `http://localhost:5000/api/v1`                         |
| `VITE_AUTH0_DOMAIN`       | Your Auth0 tenant domain, without `https://`           |
| `VITE_AUTH0_CLIENT_ID`    | Auth0 SPA client ID                                    |
| `VITE_AUTH0_CALLBACK_URL` | `http://localhost:5173` or the registered callback URL |
| `VITE_AUTH0_AUDIENCE`     | API identifier matching the backend configuration      |

All `VITE_` variables are exposed to the browser. Never put Stripe secret keys, webhook signing secrets, database credentials or Cloudinary API secrets in them.

### Auth0 configuration

Configure the Auth0 application's allowed callback URLs, logout URLs and web origins for your local frontend and deployed frontend. Enable the connections you want to test, including Google if desired. Configure the matching API audience, refresh-token support and the backend's verified-email Post Login Action. See the backend README for the full server-side setup.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). If the database is empty, sign in and create a restaurant before testing the customer ordering workflow. No external demo seed script is required.

## Build and deployment

```bash
npx tsc --noEmit
npm audit
npm run build
npm run preview
```

The production bundle is generated in `dist/`. `npm run preview` is intended for local build verification, not as a production web server.

The frontend is deployed on Render as a static site using Node.js 24, `npm ci --include=dev && npm run build` as the build command, and `dist` as the publish directory. Configure environment variables at build time and add a catch-all SPA rewrite to `/index.html` so direct navigation and browser refresh work on client-side routes.

When deploying to a new origin, update the Auth0 callback/logout/web origin allowlists and backend CORS configuration accordingly. The backend's `FRONTEND_URL` must match the frontend origin for Stripe return URLs.

## Verification

The 2026 maintenance pass focused on reliable application behavior, security boundaries and removing avoidable React warnings. Manual browser and Postman tests were used rather than introducing a full automated testing framework.

Reported successful frontend scenarios include:

| Area               | Verified behavior                                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Authentication     | Google and email account login/logout flows                                                                                   |
| Profile            | Newly created account without address renders without input warnings; profile updates work                                    |
| Restaurant images  | New saved image displayed immediately; subsequent replacements remove old tracked assets                                      |
| Restaurant edits   | Cuisine and price changes preserve the existing image                                                                         |
| Orders             | Customer payment, restaurant status progression and automatic refresh                                                         |
| Notification badge | Existing waiting orders counted; new paid orders appear without manual refresh; accepting orders decrements the count to zero |

See the backend README for API-level authorization, upload, checkout and webhook verification results. A full automated regression suite is not included in the current maintenance scope.

## Project scope

MERN Eats is a portfolio project rather than a commercial delivery platform. The current implementation deliberately favors straightforward, maintainable workflows over unnecessary infrastructure.

- Order updates are polling-based, not push notifications or WebSockets.
- Carts are browser-tab scoped, not synchronized across devices.
- Payment refunds, delivery driver management and advanced restaurant analytics are outside the current scope.
- The application does not require user-uploaded avatars or private demonstration seed scripts.

The focus is a complete, coherent customer-to-restaurant workflow, backed by server-authoritative business rules and a responsive, predictable React interface.
