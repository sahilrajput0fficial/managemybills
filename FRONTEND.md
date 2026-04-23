# Frontend Documentation

This document provides a detailed overview of the **frontend** service for **the-gst-biller**, the main React-based dashboard for users.

## 🚀 Overview

The frontend is a single-page application (SPA) built with React and Vite. It serves as the primary interface for managing businesses, generating invoices, and viewing reports.

## 📂 Directory Structure

```text
frontend/
├── src/
│   ├── api/            # Axios instance and API call definitions
│   ├── assets/         # Images, icons, and static assets
│   ├── components/     # Shared UI and Layout components
│   │   ├── ui/         # Base atoms (Button, Input, Table, etc.)
│   │   ├── layout/     # Shell components (Navbar, Sidebar, PageContainer)
│   │   └── FeatureGate.jsx # Access control wrapper
│   ├── constants/      # Shared constants (Plans, Feature keys)
│   ├── features/       # Domain-specific modules (Auth, Invoices, Inventory)
│   ├── hooks/          # Custom React hooks (usePlan, useAuth)
│   ├── store/          # Redux Toolkit store and slices
│   ├── utils/          # Formatting and calculation helpers
│   ├── App.jsx         # Main routing and provider setup
│   └── main.jsx        # Entry point
└── package.json        # Dependencies and scripts
```

## 🛠️ Key Technologies

- **React**: Component-based UI library.
- **Vite**: Ultra-fast build tool and dev server.
- **Redux Toolkit**: predictable state management.
- **Tailwind CSS**: Utility-first CSS for rapid styling.
- **Framer Motion**: Smooth animations and transitions.
- **Radix UI / React Aria**: Accessible, headless UI primitives.
- **Sonner**: Toast notifications.

## 🏗️ Architecture & Patterns

### 1. State Management
We use **Redux Toolkit** with a feature-sliced pattern. Each core domain (Invoices, Customers, Auth) has its own slice in `src/store/slices/`. 
- **Persistence**: Auth state is persisted to maintain sessions across reloads.
- **Actions**: Async operations (API calls) are handled via `createAsyncThunk`.

### 2. UI Component Library
The `src/components/ui` directory contains reusable, accessible components.
- **Atomic Design**: Base elements like `Button`, `Input`, and `Badge` are generic and highly configurable via props.
- **Consistency**: All UI elements follow a unified design language (Glassmorphism, subtle shadows, and a professional blue/indigo palette).

### 3. Access Control (Gating)
Access to Pro features is managed via the **Feature Gating** system:
- **`usePlan` Hook**: Centralized logic to check if the current user has access to a specific feature or is under a usage limit.
- **`FeatureGate` Component**: A wrapper that can either `hide` or `lock` (disable with upgrade prompt) UI elements based on the user's plan.
- **`SubscriptionGuard`**: High-level route guard that redirects Free users away from Pro-only pages.

### 4. Form Handling & Validation
Complex forms (like Invoice creation) are managed using controlled inputs with custom validation logic. We prioritize real-time feedback and automatic tax/total calculations as the user types.

## 📊 Feature Modules

Each directory under `src/features/` is a self-contained module containing:
- **`components/`**: Feature-specific UI (e.g., `InvoiceForm`, `ItemGrid`).
- **`pages/`**: The top-level views that are registered in `App.jsx`.

---

For architectural details, see [ARCHITECTURE.md](../ARCHITECTURE.md).
