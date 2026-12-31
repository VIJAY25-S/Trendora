# Trendora

Trendora is a React/Vite storefront backed by an Express API and MongoDB.

## Project structure

```text
Trendora/
├── frontend/           # React/Vite customer and admin UI
│   ├── public/
│   └── src/
│       ├── admin/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
├── backend/            # Express/MongoDB API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
└── package.json        # Workspace-level commands
```

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally or a MongoDB Atlas connection string

## Backend setup

1. In `backend`, copy `.env.example` to `.env`.
2. Set `MONGO_URI`, a unique `JWT_SECRET` (at least 32 characters), `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (at least 12 characters).
3. Install and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

The configured administrator is created on the first successful start if that email is not already registered. Public registration only creates customer accounts. The API listens on port 5000 by default.
Customers sign in at `/login`; administrators use `/admin/login`. Successful administrator sign-in opens the protected dashboard at `/admin`.

## Frontend setup

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000`. Set `VITE_API_URL` if the deployed API uses a different URL. Set backend `CLIENT_URL` to the frontend origin (comma-separated for multiple origins) in production.

After installing dependencies in both folders and configuring MongoDB, you can also start the backend and frontend together from the project root:

```powershell
npm run dev
```

The backend does not seed demo products. It imports the six user-provided accessory images once with the approved prices; stock remains unset until an administrator enters the actual quantities, so those cards cannot be added to cart or checked out yet. Add and manage other real products from the admin dashboard; the storefront displays products returned by the API and reports database/API errors with a retry option. The confirmed legacy demo product IDs are removed on startup; order records remain untouched and retain their item snapshots.

## Deploy to Render

This repository includes a Render Blueprint for a single Node web service that builds the frontend and serves it with the API.

1. Push the repository, including `render.yaml`, to GitHub.
2. In Render, choose **New +** → **Blueprint** and connect this repository.
3. Enter `MONGO_URI`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` (at least 12 characters) when prompted. Render generates `JWT_SECRET`.
4. Deploy the Blueprint. Render uses `/api` as the health check.

The MongoDB Atlas URI must allow connections from Render. Keep deployment secrets in Render's environment settings, not in Git or frontend `VITE_*` variables.

## Features

- Product catalog and admin product management backed by MongoDB
- Database-driven main categories and subcategories with admin image uploads stored in MongoDB GridFS
- Product search, category filters, and price/newest sorting
- Customer registration, login, and authenticated order history
- Cash-on-delivery checkout with server-verified product prices and stock
- Live admin dashboard with order status, recent orders, and low-stock alerts
- Admin product, category, order, and customer management
- Admin dashboard metrics for products, orders, customer accounts, and sales

Category images are uploaded by administrators to the MongoDB GridFS bucket and referenced by category/subcategory image URLs. Uploaded image URLs are generated from the API request host; set the optional backend `API_PUBLIC_URL` environment variable when the public API origin differs from the request host.
On startup, recognized legacy categories are linked to the new catalog; existing products are retained.

Online payment processing is not enabled; checkout currently supports cash on delivery only.
