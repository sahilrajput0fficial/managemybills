# GST Biller API Documentation

This document provides a comprehensive overview of the available API endpoints in the GST Biller SaaS application.

## Base URL
The API base URL is typically: `http://localhost:5000/api` (Local Development)

## Authentication

Most routes are protected by session-based authentication.

### Required Headers
- `Cookie`: `session=[token]` (Managed by browser)
- `x-company-id`: Required for all feature-specific routes (Invoices, Customers, Items, etc.) to ensure multi-tenant isolation.

---

## Health Check
`GET /health/`
Returns the server status and timestamp.

---

## 1. Authentication (`/auth`)

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/auth/signup` | `POST` | User registration | No |
| `/auth/login` | `POST` | User login | No |
| `/auth/logout` | `POST` | User logout | No |
| `/auth/resend-verification` | `POST` | Resend verification email | No |
| `/auth/me` | `GET` | Get current user profile | Yes |
| `/auth/update-password` | `PUT` | Update user password | Yes |

---

## 2. Companies (`/companies`)

Prefix: `/companies`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/companies/create` | `POST` | Create a new company | Yes |
| `/companies/get` | `GET` | List all companies owned by the user | Yes |
| `/companies/get/:id` | `GET` | Get detailed information for a company | Yes (x-company-id) |
| `/companies/:id` | `PATCH` | Update company information | Yes (x-company-id) |

---

## 3. Customers & Suppliers

### Customers (`/customer`)
Prefix: `/customer`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/customer/create` | `POST` | Add a new customer | Yes (x-company-id) |
| `/customer/get` | `GET` | List all customers | Yes (x-company-id) |
| `/customer/get/:id` | `GET` | Get customer details by ID | Yes (x-company-id) |

### Suppliers (`/supplier`)
Prefix: `/supplier`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/supplier/create` | `POST` | Add a new supplier | Yes (x-company-id) |
| `/supplier/get` | `GET` | List all suppliers | Yes (x-company-id) |

---

## 4. Items & Inventory (`/items`)

Prefix: `/items`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/items/add` | `POST` | Create a new item/product | Yes (x-company-id) |
| `/items/get` | `GET` | List all items | Yes (x-company-id) |
| `/items/category/add` | `POST` | Add item category | Yes (x-company-id) |
| `/items/category/get` | `GET` | List categories | Yes (x-company-id) |
| `/items/brand/add` | `POST` | Add brand | Yes (x-company-id) |
| `/items/brand/get` | `GET` | List brands | Yes (x-company-id) |
| `/items/unit/add` | `POST` | Add measurement unit | Yes (x-company-id) |
| `/items/unit/get` | `GET` | List units | Yes (x-company-id) |
| `/items/model/add` | `POST` | Add item model | Yes (x-company-id) |
| `/items/model/get` | `GET` | List models | Yes (x-company-id) |

---

## 5. Invoices & Sales (`/invoices`)

Prefix: `/invoices`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/invoices/` | `POST` | Create a new invoice | Yes (x-company-id) |
| `/invoices/get` | `GET` | List all invoices | Yes (x-company-id) |

---

## 6. Purchases (`/purchases`)

Prefix: `/purchases`

### Purchase Bills
| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/purchases/bills` | `POST` | Add a purchase bill | Yes (x-company-id) |
| `/purchases/bills` | `GET` | List purchase bills | Yes (x-company-id) |
| `/purchases/bills/:id` | `GET` | Get purchase bill by ID | Yes (x-company-id) |

### Purchase Orders
| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/purchases/orders` | `POST` | Add a purchase order | Yes (x-company-id) |
| `/purchases/orders` | `GET` | List purchase orders | Yes (x-company-id) |

### Purchase Returns (Debit Notes)
| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/purchases/returns` | `POST` | Add a purchase return | Yes (x-company-id) |
| `/purchases/returns` | `GET` | List purchase returns | Yes (x-company-id) |

---

## 7. Ledger & Financials

### Ledger (`/ledger`)
Prefix: `/ledger`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/ledger/` | `GET` | Get transaction ledger | Yes (x-company-id) |

### Ledger Accounts (`/ledger-accounts`)
Prefix: `/ledger-accounts`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/ledger-accounts/` | `GET` | List all ledger accounts | Yes (x-company-id) |
| `/ledger-accounts/:accountId` | `GET` | Get details for specific account | Yes (x-company-id) |

### Accounts (`/accounts`)
Prefix: `/accounts` (External Bank/Cash accounts)

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/accounts/create` | `POST` | Create bank/cash account | Yes (x-company-id) |
| `/accounts/get` | `GET` | List accounts | Yes (x-company-id) |
| `/accounts/get/:id` | `GET` | Get account by ID | Yes (x-company-id) |
| `/accounts/:id` | `PATCH` | Update account | Yes (x-company-id) |
| `/accounts/:id` | `DELETE` | Delete account | Yes (x-company-id) |

---

## 8. Payments (`/payments`)

Prefix: `/payments`

| Endpoint | Method | Description | Auth Required |
| :--- | :---: | :--- | :---: |
| `/payments/create` | `POST` | Record a payment (In/Out) | Yes (x-company-id) |
| `/payments/get` | `GET` | List payments | Yes (x-company-id) |
