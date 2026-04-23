# Architecture Documentation

This document describes the high-level architecture of **the-gst-biller**, detailing the system components, data flow, and key technical decisions.

## 🏛️ System Overview

The application follows a classic client-server architecture with a centralized database.

```mermaid
graph TD
    A[Client - React Dashboard] -->|REST API| B[Backend - Node/Express]
    B -->|SQL / Auth| C[Supabase - Auth & PostgreSQL]
    B -->|PDF Generation| D[Puppeteer Service]
    A -->|Static Assets| E[Vercel/CDN]
```

## 🏗️ Core Components

### 1. Frontend (React Dashboard)
- **State Management**: Managed via **Redux Toolkit**. Slices are organized by feature (Auth, Company, Invoices, Inventory, etc.).
- **Routing**: Handled by **React Router v7**. Includes custom guards like `SubscriptionGuard` for plan-based routing.
- **UI Components**: A mix of custom components and **Radix UI** primitives, styled with **Tailwind CSS**.
- **PDF/Excel**: Handled via `jspdf`, `exceljs`, and backend-triggered Puppeteer exports.

### 2. Backend (Node/Express Server)
- **API Engine**: Express.js using ES Modules. Organized by features (e.g., `src/features/invoices`).
- **Middleware**:
    - `authMiddleware`: Verifies Supabase JWT and attaches user/plan info to the request.
    - `subscriptionMiddleware`: Enforces feature-level gating and usage limits.
    - `companyAuthMiddleware`: Ensures requests are scoped to the correct company context.
- **Reporting**: Uses **Puppeteer** to render HTML templates into professional PDFs.

### 3. Database & Auth (Supabase)
- **Auth**: Leverages Supabase GoTrue for secure user authentication and session management.
- **Database**: PostgreSQL database.
- **Security**: Row Level Security (RLS) is used as a secondary defense layer to ensure data isolation between users and companies.

## 🔄 Key Technical Flows

### Authentication & Authorization
1. User logs in via the Frontend using Supabase Auth.
2. A JWT is stored in a secure cookie.
3. Every request to the Backend includes this JWT.
4. `authMiddleware` validates the JWT and queries the user's current subscription plan.
5. `subscriptionMiddleware` checks if the requested action is allowed under the user's plan.

### Multi-Company Support
- Users can manage multiple companies.
- Every entity (Invoice, Item, Customer) is associated with a `company_id`.
- The `companyAuthMiddleware` validates the `x-company-id` header on every request to ensure users only access data they own.

### Subscription & Gating
- Plans are defined in a central config (`backend/src/config/plans.js`).
- **Feature Gating**: Blocks entire modules (e.g., Inventory) for Free users.
- **Usage Limits**: Blocks creation of new records (e.g., more than 50 invoices) for Free users.
- **Frontend Sync**: The frontend consumes the plan definition to show/hide UI elements or show upgrade prompts.

## 🛠️ Data Model Highlights

- **Users**: Core user profiles and their global subscription plan.
- **Companies**: Business entities owned by users.
- **Parties**: Customers and Suppliers associated with a company.
- **Invoices/Bills**: The core transactional data, including line items and tax breakdowns.
- **Inventory**: Stock levels and history for items.

---

For more details on specific implementations, see:
- [BACKEND.md](./BACKEND.md)
- [FRONTEND.md](./FRONTEND.md)
- [DATABASE.md](./DATABASE.md)
