# Database Documentation

This document describes the database schema, relationships, and data management strategies for **the-gst-biller**.

## 🗄️ Overview

The project uses **PostgreSQL** hosted on **Supabase**. The database handles complex relationships between users, companies, inventory, and transactional documents (invoices, bills, etc.).

## 📊 Core Tables

### User & Access Control
- **`users`**: Stores user profiles and their global `plan` level (0 for Free, 1 for Pro).
- **`companies`**: Business entities owned by users. All other data is scoped to a `company_id`.

### Party Management
- **`parties`**: Centralized table for both **Customers** and **Suppliers**.
    - `type`: Either `'Customer'` or `'Supplier'`.
    - Stores contact info, GSTIN, and billing addresses.

### Inventory & Items
- **`items`**: Products or services sold/purchased.
- **`categories`**, **`brands`**, **`units`**, **`models`**: Lookup tables for organizing items.
- **`stock_ledger`**: Tracks every stock movement (IN/OUT) for inventory reconciliation.

### Sales Documents
- **`invoices`**: GST-compliant sales invoices.
- **`invoice_items`**: Line items for each invoice.
- **`sales_estimates`** / **`sales_estimate_items`**: Quotations for customers.
- **`sales_orders`**: Confirmed orders from customers.
- **`sales_returns`**: Credit notes for returned goods.

### Purchase Documents
- **`purchase_bills`**: Inward bills from suppliers.
- **`purchase_bill_items`**: Line items for each purchase bill.
- **`purchase_orders`**: Orders sent to suppliers.
- **`purchase_returns`**: Debit notes for returns to suppliers.

### Finance & Accounting
- **`payments`**: Records of payments received or made.
- **`income_expenses`**: Tracking of non-trade related cash flow.
- **`ledger_transactions`**: Automated double-entry records generated from invoices/bills.
- **`ledger_transactions_account`**: Mapping of transactions to specific ledger accounts.

## 🛡️ Security & Isolation

### Multi-Tenancy
Every table (except `users` and `companies`) contains a `company_id` column.
- **Backend Enforcement**: The `companyAuthMiddleware` ensures that any request to a `company_id` is made by a user who has permission for that company.
- **RLS (Row Level Security)**: Supabase RLS policies are implemented to ensure that even if a backend vulnerability exists, the database layer prevents cross-company data leaks.

### Soft Deletes
Many core tables implement a soft-delete pattern (e.g., `deleted_at` or `is_deleted`) to allow for a "Recycle Bin" feature (Pro only).

## 🔄 Data Integrity

- **Foreign Keys**: Strict FK constraints are used to ensure that items cannot be deleted if they are referenced in invoices, and invoices cannot exist without a valid party.
- **Transactions**: Complex operations (like creating an invoice AND updating stock AND creating a ledger entry) are wrapped in SQL transactions to ensure atomicity.

## 🚀 Migrations & Maintenance

- **Supabase Dashboard**: The primary method for schema changes.
- **Maintenance Scripts**: Located in `backend/scripts/`, used for bulk data corrections or schema-heavy migrations that require logic (e.g., `run_stock_migration.js`).

---

For architectural details, see [ARCHITECTURE.md](../ARCHITECTURE.md).
