# The GST Biller

A comprehensive, production-ready GST Invoicing and Inventory Management system built for Indian businesses. This platform allows users to manage companies, parties (customers/suppliers), inventory, and generate GST-compliant invoices, purchase bills, and reports.

## 🚀 Features

- **GST Invoicing**: Generate professional GST-compliant invoices with automatic tax calculations.
- **Inventory Management**: Track stock levels, manage items, and view inventory history.
- **Party Management**: Centralized management for Customers and Suppliers.
- **Comprehensive Reports**: GSTR reports, sales/purchase summaries, and ledger views.
- **Subscription System**: Tiered access control (Free/Pro) with feature gating and usage limits.
- **Data Export**: Export invoices and reports to PDF and Excel formats.
- **Staff Management**: Multi-user access for Pro subscribers.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Redux Toolkit, Tailwind CSS, Framer Motion, Radix UI.
- **Backend**: Node.js, Express, Puppeteer (for PDF generation).
- **Database**: PostgreSQL via Supabase (with Row Level Security).
- **Authentication**: Supabase Auth with custom middleware for plan verification.

## 📂 Project Structure

```text
the-gst-biller/
├── backend/          # Express.js server & API
├── frontend/         # Main React Dashboard (Core App)
├── web/              # Landing Page / Refactored Web Interface (TS + Tailwind 4)
├── docx/             # Technical documentation & guides
└── scratch/          # Temporary workspace
```

## 🚦 Quick Start

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Supabase account & project

### Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd the-gst-biller
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   cp .env.example .env  # Add your Supabase & DB credentials
   npm install
   npm run dev
   ```

3. **Frontend Setup**:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Web (Landing Page) Setup**:
   ```bash
   cd ../web
   npm install
   npm run dev
   ```

## 📖 Documentation

Detailed documentation can be found in the following files:

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design and technical flows.
- [BACKEND.md](./BACKEND.md) - API structure and middleware details.
- [FRONTEND.md](./FRONTEND.md) - Component library and state management.
- [DATABASE.md](./DATABASE.md) - Schema and Supabase configuration.
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Docker and production setup.
- [SUBSCRIPTION.md](./docx/subscription_working_guide.md) - Detailed guide on the plan system.

## 🤝 Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the ISC License.
