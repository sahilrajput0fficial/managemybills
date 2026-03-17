# NowBilling24 — API Documentation

This document lists all the prerequisite APIs for the **NowBilling24** platform. These APIs are essential for the core functionality of the SaaS billing application.

---

## 🛠️ Status Legend
- ✅ **Implemented**: API is ready for use.
- ⏳ **Planned**: API is defined in the roadmap but not yet implemented.

---

## 🔐 Authentication & Profile (`/api/v1/auth`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| POST | `/signup` | Create a new user account | ✅ Implemented |
| POST | `/login` | Authenticate user and get session | ✅ Implemented |
| GET | `/me` | Get current authenticated user details | ✅ Implemented |
| PUT | `/update-password` | Update user password | ✅ Implemented |

---

## 🏥 System Health (`/api/v1/health`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/` | Check if the backend server is running | ✅ Implemented |

---

## 🏢 Business & Workspace (`/api/v1/companies`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all companies for the user | ⏳ Planned |
| POST | `/` | Create a new company/workspace | ⏳ Planned |
| GET | `/:id` | Get specific company details | ⏳ Planned |
| PUT | `/:id` | Update company information | ⏳ Planned |
| DELETE | `/:id` | Delete a company (soft delete) | ⏳ Planned |

---

## 👥 Parties (Customers & Suppliers) (`/api/v1/parties`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all parties (customers/suppliers) | ⏳ Planned |
| POST | `/` | Add a new party | ⏳ Planned |
| GET | `/:id` | Get party details and ledger summary | ⏳ Planned |
| PUT | `/:id` | Update party information | ⏳ Planned |
| DELETE | `/:id` | Remove a party | ⏳ Planned |

---

## 📦 Inventory & Items (`/api/v1/items`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all inventory items/services | ⏳ Planned |
| POST | `/` | Create a new item | ⏳ Planned |
| GET | `/:id` | Get item details and stock levels | ⏳ Planned |
| PUT | `/:id` | Update item details | ⏳ Planned |
| DELETE | `/:id` | Delete an item | ⏳ Planned |

---

## 💰 Sales Transactions (`/api/v1/sales`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/invoices` | List all sales invoices | ⏳ Planned |
| POST | `/invoices` | Create a new GST invoice | ⏳ Planned |
| GET | `/estimates` | List all quotes/estimates | ⏳ Planned |
| POST | `/estimates` | Create a new estimate | ⏳ Planned |
| GET | `/orders` | List sales orders | ⏳ Planned |
| POST | `/orders` | Create a new sales order | ⏳ Planned |

---

## 🛒 Purchase Transactions (`/api/v1/purchases`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/bills` | List all purchase bills | ⏳ Planned |
| POST | `/bills` | Record a new purchase bill | ⏳ Planned |
| GET | `/orders` | List purchase orders | ⏳ Planned |
| POST | `/orders` | Create a new purchase order | ⏳ Planned |

---

## 🏦 Finance & Banking (`/api/v1/finance`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/accounts` | List cash and bank accounts | ⏳ Planned |
| POST | `/accounts` | Add a new bank/cash account | ⏳ Planned |
| GET | `/transactions` | List all ledger transactions | ⏳ Planned |
| POST | `/transactions` | Record a deposit/withdrawal/transfer | ⏳ Planned |

---

## ⚙️ Settings & Configuration (`/api/v1/settings`)
| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| GET | `/` | Get company settings and preferences | ⏳ Planned |
| PUT | `/` | Update settings (invoice prefix, tax defaults) | ⏳ Planned |
