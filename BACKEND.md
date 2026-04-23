# Backend Documentation

This document provides a detailed overview of the **backend** service for **the-gst-biller**.

## 🚀 Overview

The backend is a Node.js Express application that serves as the core API and orchestration layer. It handles authentication, data persistence, business logic enforcement (GST rules), and document generation.

## 📂 Directory Structure

```text
backend/
├── src/
│   ├── config/         # Database and global configurations
│   ├── features/       # Business logic modules (Domain-driven)
│   ├── middlewares/    # Custom Express middlewares
│   ├── routes/         # Central API route definitions
│   ├── utils/          # Shared utility functions
│   ├── app.js          # Express app configuration
│   └── server.js       # Entry point
├── scripts/            # Database migrations and maintenance scripts
└── package.json        # Dependencies and scripts
```

## 🛠️ Key Technologies

- **Express.js**: Web framework for building RESTful APIs.
- **Supabase JS**: Integration with Supabase Auth and Database.
- **node-postgres (pg)**: Direct PostgreSQL access for complex queries.
- **Puppeteer**: Headless Chrome for rendering professional PDF invoices from HTML.
- **Swagger**: API documentation (available at `/api/v1/docs`).

## 🔐 Middleware Layers

The backend uses a multi-layered middleware approach for security and context:

1.  **`authMiddleware`**:
    - Verifies the Supabase JWT.
    - Fetches the user's subscription plan.
    - Attaches `req.user` to the request object.
2.  **`companyAuthMiddleware`**:
    - Validates the `x-company-id` header.
    - Ensures the user has permission to access data for the specified company.
3.  **`subscriptionMiddleware`**:
    - **`requireFeature(feature)`**: Blocks access to entire modules (e.g., Inventory) if the plan doesn't include it.
    - **`requireUnderLimit(entity)`**: Prevents creation of records (Invoices, Customers) if the plan's usage limit is reached.
4.  **`errorHandler`**:
    - Centralized error handling that returns consistent JSON responses and logs to Sentry in production.

## 📦 Feature Modules

The code is organized into feature-based directories under `src/features/`. Each module typically contains:
- `*.routes.js`: Route definitions for the feature.
- `*.controller.js`: Request/Response handling logic.
- `*.service.js`: Business logic and database interactions.

### Major Features:
- **Invoices**: Handles GST-compliant invoice creation and PDF generation.
- **Inventory**: Tracks stock movements and item history (Pro only).
- **Accounts & Payments**: Manages cash flow and payment tracking.
- **Ledger**: Automated double-entry book-keeping views.

## 🧪 Database & Migrations

- **Database**: PostgreSQL hosted on Supabase.
- **Schema**: Tables use UUIDs for IDs and JSONB for flexible data storage where appropriate (e.g., invoice line items).
- **Scripts**: Located in `backend/scripts/`, used for data migrations and stock reconciliation.

## 📑 API Reference

The API is versioned at `/api/v1`. 

- **Public**: `POST /api/v1/auth/login`, `GET /api/v1/health`
- **Protected**: `GET /api/v1/invoices`, `POST /api/v1/customer/create`, etc.
- **Pro Gated**: `GET /api/v1/inventory/*`

Detailed endpoint definitions are available via the Swagger UI at the `/api/v1/docs` route when running in development mode.

---

For architectural details, see [ARCHITECTURE.md](../ARCHITECTURE.md).
