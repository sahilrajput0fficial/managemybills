# NowBilling24 - Features & Modules Documentation

This document provides a detailed breakdown of all implemented pages and features within the **NowBilling24** platform. It serves as a functional guide for stakeholders and a roadmap for development.

---

## 💎 Core Business Modules

### 💰 Sales & Revenue
Comprehensive management of the revenue cycle, focused on GST compliance and professional presentation.

- **Sales Invoices**: High-fidelity GST invoice generation.
    - *Features*: Multi-item billing, discount management, automated GST (CGST/SGST/IGST) calculations, and professional PDF/Thermal printing.
- **Estimates/Quotations**: Professional pricing proposals.
    - *Features*: Draft creation of quotes with easy one-click conversion to finalized sales invoices.
- **Sales Orders**: Tracking committed orders.
    - *Features*: Status tracking from order receipt to billing.
- **Payments In**: Revenue collection tracking.
    - *Features*: Link payments to specific invoices and track partial payments.
- **Sales Returns**: Credit Note management.
    - *Features*: Handling of goods returned by customers with automated inventory re-stocking.

### 🛒 Purchases & Supply Chain
Streamlined management of outward cash flow and supply relations.

- **Purchase Bills**: Direct entry of vendor bills.
    - *Features*: Input Tax Credit (ITC) tracking and vendor balance management.
- **Payment Out**: Managing payables.
    - *Features*: Recording payments to suppliers via cash, bank, or cheque.
- **Purchase Orders**: Systematic procurement.
    - *Features*: Creating and tracking orders sent to vendors.
- **Purchase Returns**: Debit Note management.
    - *Features*: Recording returns to suppliers for defective or unneeded stock.
- **Vendor Ledger**: Supplier financial snapshots.
    - *Features*: Detailed debit/credit history for every supply partner.

### 📦 Inventory & Stock Control
Precision tracking of goods and multi-warehouse operations.

- **Item Management**: Centralized product database.
    - *Features*: HSN code mapping, SKU tracking, multi-unit support, and opening stock management.
- **Warehousing (Godowns)**: Multi-location tracking.
    - *Features*: Monitor stock levels independently across different physical locations.
- **Stock Automation**: Transfers and Adjustments.
    - *Features*: Move stock between godowns or perform manual adjustments for breakage/loss with audit trails.
- **Low Stock Signals**: Proactive alerts.
    - *Features*: Automated dashboard notifications when stock falls below user-defined reorder levels.

---

## 🏦 Financial & Cash Management

### 💱 Cash & Bank Accounts
Real-time monitoring of all liquid assets.

- **Account Management**: Support for multiple bank and cash accounts.
- **Bank Transactions**: Record deposits, withdrawals, and bank charges.
- **Cheque Register**: Comprehensive tracking of cleared and uncleared cheques.

### 📈 Income & Expenses
Categorized tracking of non-inventory financial flows.

- **Category Engine**: Create unlimited categories (e.g., Office Rent, Salary, Consulting Fee).
- **Direct Entry**: Fast recording of operational expenses and non-sales income.

---

## 📊 Reporting & Analytics
Deep business insights with professional financial statements.

- **Sales/Purchase Reports**: Summary and item-wise performance analysis.
- **GST Reports**: GSTR-1 and GSTR-3B summaries for easy tax filing.
- **Financial Statements**: Day Book, Balance Sheet, and Profit & Loss Statement.
- **Security & Compliance**: Audit logs tracking every change in the workspace.

---

## 🛠️ Specialized Utilities & Settings

### 🔧 Business Tools
- **GST Calculator**: Instant tax calculation for any amount.
- **HSN/SAC Finder**: Integrated search for tax classifications.
- **Unit Converter**: Universal conversion tool for standard business units.
- **Cash Counter**: For quick denomination-based end-of-day tallying.

### ⚙️ Platform Management
- **Audit Logs**: 100% transparency with technical metadata for every transaction.
- **Recycle Bin**: 30-day safety net allowing for the restoration of accidentally deleted records.
- **Invoice Customization**: Choose from premium "Classic", "Modern", and "Thermal" templates.
- **Multi-Workspace**: Manage multiple companies or branches from a single unified login.

---

## 🚀 Future Roadmap
Implemented features are continuously refined. Upcoming enhancements include:
- Tally/ERP Integration.
- WhatsApp/Email automation for invoice delivery.
- AI-powered expense categorization.
- Advanced E-Way bill generation.
