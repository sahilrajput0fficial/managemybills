# NowBilling24 - Frontend Documentation

Welcome to the official frontend documentation for **NowBilling24**, a high-performance, premium SaaS platform for GST billing and business management. This document provides a comprehensive overview of the architecture, components, design patterns, and module structures used in the application.

---

## 🚀 Technology Stack

NowBilling24 is built with a modern, professional frontend stack focused on speed, developer experience, and visual excellence.

- **Framework**: [React 19](https://react.dev/) (Utilizing Functional Components & Hooks)
- **Build Tool**: [Vite 8](https://vitejs.dev/) (For ultra-fast HMR and optimized production builds)
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/) (Utility-first styling for maximum flexibility)
- **Routing**: [React Router DOM 7](https://reactrouter.com/) (Client-side routing with nested layouts)
- **Icons**: [Google Material Symbols](https://fonts.google.com/icons) (Outlined variant for a modern, sleek look)
- **State Management**: [React Context API](https://react.dev/learn/passing-data-deeply-with-context) (Lightweight, efficient state for company and workspace context)

---

## 📁 Project Structure

The codebase follows a modular and scalable directory structure:

```text
src/
├── assets/             # Static assets (images, global icons)
├── components/         # Reusable UI segments
│   ├── ui/             # Atomic components (Buttons, Cards, Inputs)
│   ├── layout/         # Structural components (Header, Sidebar, Layout)
│   ├── dashboard/      # Dashboard-specific visuals (KPI Cards, Charts)
│   └── [modules]/      # Feature-specific components (Sales, Purchase, etc.)
├── constants/          # Global constants and configuration
├── context/            # Context providers (CompanyContext, AuthContext)
├── pages/              # Top-level route components
│   ├── settings/       # Organization and user configuration
│   ├── reports/        # Financial and tax-specific reporting
│   ├── utilities/      # Business tools (Calculators, Converters)
│   └── [ModuleName].jsx # Core feature pages (SalesInvoices, Inventory, etc.)
├── App.jsx             # Main application entry and routing
├── index.css           # Global styles and tailwind directives
└── main.jsx            # React root mounting
```

---

## 🛠️ Core UI Architecture

### 1. Design System & Aesthetics
NowBilling24 follows a **Minimalist Premium** aesthetic. Key design tokens include:
- **Primary Color**: `#372fa2` (Deep Navy Violet) — Used for primary actions, active states, and branding.
- **Typography**: Inter / System UI stack. High emphasis on **Font Weights** (800/900 for headings) and **Letter Spacing** (tracking-tight/widest).
- **Surface**: Subtle gradients, high-radius corners (`rounded-[2rem]`), and clean border separators (`border-slate-200`).

### 2. Layout System
The `DashboardLayout.jsx` manages the core window structure:
- **Sidebar**: A persistent (collapsible) navigational anchor on the left.
- **Header**: A light-themed, minimal utility bar at the top of the content area for global search, notifications, and profile.
- **Content Area**: A scrollable container with standardized padding (`p-6`) and a max-width wrapper (`max-w-7xl`).

### 3. Reusable UI Components (`src/components/ui`)
Every element is built as a reusable atomic component to ensure consistency:
- **Button**: Supports multiple variants (`primary`, `outline`, `danger`, `ghost`) and sizes.
- **Card**: Standard container with consistent shadow, padding, and corner radius.
- **Table**: Standardized data grid components (`THead`, `TBody`, `TR`, `TH`, `TD`) with optimized spacing for business records.
- **Input / Select**: Form controls with unified border focus states using the primary brand color.
- **Badge**: Status indicators with semantic coloring (confirmed, pending, cancelled, etc.).

---

## 🧩 Feature Modules

### 💰 Sales & Billing
Handles all revenue-related activities.
- **Pages**: `SalesInvoices`, `SalesOrders`, `SalesEstimates`, `SalesReturns`.
- **Key Features**: High-fidelity invoice creation modals and PDF printing logic with asset injection.

### 📦 Inventory Management
Complete stock tracking and warehouse management.
- **Pages**: `InventoryItems`, `InventoryCategories`, `InventoryGodowns`, `InventoryTransfers`.
- **Key Features**: Low-stock alerts and history of adjustments.

### 👤 Parties (CRM/SRM)
Manages relationships with customers and suppliers.
- **Pages**: `PartiesCustomers`, `PartiesSuppliers`, `PartiesLedger`.
- **Key Features**: Detailed ledger views and outstanding payment tracking.

### 🏦 Banking & Cash
Real-time tracking of liquid assets.
- **Pages**: `CashBankAccounts`, `BankTransactions`, `Cheques`.

---

## ⚙️ Specialized Systems

### 🗑️ Recycle Bin
A safety-net feature that stores deleted records for 30 days. It uses a consistent data table layout but with "Restore" and "Permanently Delete" as primary actions.

### 📜 System Audit Logs
A technical module for tracking every change made within the organization, accessible via `/audit-logs`. It features detailed metadata modals for troubleshooting.

### 🖨️ Printing System
A specialized printing utility injected into `InvoiceTemplates.jsx` that ensures web styles (Tailwind) are correctly rendered in standard browser print windows via CSS injection.

---

## 🛠️ Development Workflow

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

---

## 📜 Future Extensions
When adding new pages or components, follow the **NowBilling UI Checklist**:
1. [ ] Use semantic HTML tags.
2. [ ] Follow the `Breadcrumbs -> Header Area -> Content` page structure.
3. [ ] Use the primary brand color `#372fa2` for active/positive actions.
4. [ ] Ensure all tables use the standard `src/components/ui/Table.jsx` component.
5. [ ] Verify both mobile and desktop views for responsive layouting.
