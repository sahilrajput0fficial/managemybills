# NowBilling24 — Revised Database Schema
**Version 2.0 | GST Biller SaaS | Corrected & Production-Ready**

---

## Colour Legend

| Marker | Meaning |
| :--- | :--- |
| 🟢 NEW | New field added in v2.0 |
| 🟡 FIX | Existing field corrected / renamed |
| ⚪ — | Unchanged field |

---

## Summary of Changes

| # | Severity | Change Applied |
| :--- | :--- | :--- |
| 1 | 🔴 Critical | Added `companyId` (tenant isolation) to **every** schema — mandatory for multi-tenant SaaS |
| 2 | 🔴 Critical | Added `cgst`, `sgst`, `igst`, `cess` breakdown to Documents & Line Items — enables GSTR-1/3B filing |
| 3 | 🔴 Critical | **Schema 10 (Settings & Preferences) written from scratch** — was entirely missing |
| 4 | 🔴 Critical | Added `createdAt`, `updatedAt`, `createdBy`, `updatedBy` audit timestamps to all schemas |
| 5 | 🟠 Major | Removed denormalised `partyName` from Documents — fetch via JOIN at query time |
| 6 | 🟠 Major | Added `placeOfSupply` override at the Document level (overrides Party default per invoice) |
| 7 | 🟠 Major | Resolved `gstType` naming collision — `regType` on Party, `taxCalcType` on Document |
| 8 | 🟠 Major | Added `currency` + `exchangeRate` to Documents for export/SEZ invoices |
| 9 | 🟠 Major | `logo` renamed to `logoUrl` (VARCHAR/URL only) — no blobs stored in the database |
| 10 | 🟡 Moderate | Added `openingBalanceDate` to Parties and Cash Accounts |
| 11 | 🟡 Moderate | Added `status` field to Cash & Bank Accounts |
| 12 | 🟡 Moderate | Renamed ambiguous `accountId` to `cashBankAccountId` in Ledger Transactions |

---

## 🏢 Core Modules

### 1. Company / Workspace

> Every child schema must reference `Company.id` via `companyId` for multi-tenant data isolation.

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique tenant identifier (UUID v4) | ⚪ |
| `name` | VARCHAR(200) | ✅ | Legal registered business name | ⚪ |
| `gstin` | CHAR(15) | ❌ | GSTIN — format: `[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]` | 🟡 FIX: renamed from `gst` |
| `address` | TEXT | ✅ | Full registered address | ⚪ |
| `logoUrl` | VARCHAR(500) | ❌ | CDN/Storage URL only — blobs go to object storage, not DB | 🟡 FIX: renamed from `logo` |
| `type` | ENUM | ✅ | `Retail` \| `Service` \| `Manufacturing` \| `Wholesale` | ⚪ |
| `currency` | CHAR(3) | ✅ | Default ISO 4217 currency code e.g. `INR`, `USD` | 🟢 NEW |
| `financialYearStart` | DATE | ✅ | Start date of financial year e.g. `Apr 01` | 🟢 NEW |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |

---

### 2. Parties (Customers & Suppliers)

> Central contact database. `regType` replaces the old `gstType` to avoid collision with the Document-level field.

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique party identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `type` | ENUM | ✅ | `Customer` \| `Supplier` \| `Both` | ⚪ |
| `name` | VARCHAR(200) | ✅ | Full legal party name | ⚪ |
| `status` | ENUM | ✅ | `Active` \| `Inactive` | ⚪ |
| `mobile` | VARCHAR(15) | ❌ | Primary contact number | ⚪ |
| `email` | VARCHAR(200) | ❌ | Email address | ⚪ |
| `regType` | ENUM | ✅ | GST registration: `Unregistered` \| `Regular` \| `Composition` \| `SEZ` \| `Overseas` | 🟡 FIX: renamed from `gstType` |
| `gstin` | CHAR(15) | ❌ | GSTIN — required when `regType = Regular \| Composition` | ⚪ |
| `pan` | CHAR(10) | ❌ | PAN card number | ⚪ |
| `placeOfSupply` | VARCHAR(50) | ✅ | Default state/place of supply (overridable per invoice) | ⚪ |
| `paymentTerms` | VARCHAR(50) | ❌ | Default credit period e.g. `Net 30` | ⚪ |
| `paymentMode` | ENUM | ❌ | `Cash` \| `Bank` \| `UPI` \| `Cheque` \| `Credit` | ⚪ |
| `billingAddress` | TEXT | ❌ | Postal billing address | ⚪ |
| `shippingAddress` | TEXT | ❌ | Delivery address (defaults to billingAddress) | ⚪ |
| `openingBalance` | DECIMAL(15,2) | ❌ | Initial balance at time of party creation | ⚪ |
| `openingBalanceDate` | DATE | ❌ | Effective date of the opening balance | 🟢 NEW |
| `balanceType` | ENUM | ❌ | `Dr` (Debit) \| `Cr` (Credit) | ⚪ |
| `creditLimit` | DECIMAL(15,2) | ❌ | Maximum credit allowed — `0` = unlimited | ⚪ |
| `bankName` | VARCHAR(100) | ❌ | Party's bank name | ⚪ |
| `accountNo` | VARCHAR(20) | ❌ | Bank account number | ⚪ |
| `ifscCode` | CHAR(11) | ❌ | Bank IFSC code | ⚪ |
| `remarks` | TEXT | ❌ | Internal notes | ⚪ |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |
| `createdBy` | UUID (FK → Staff) | ✅ | Staff member who created the record | 🟢 NEW |
| `updatedBy` | UUID (FK → Staff) | ❌ | Staff member who last modified | 🟢 NEW |

---

## 📦 Inventory Management

### 3. Inventory Items

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique item identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `name` | VARCHAR(200) | ✅ | Item/product name | ⚪ |
| `sku` | VARCHAR(100) | ❌ | Stock Keeping Unit — unique per company | ⚪ |
| `barcode` | VARCHAR(100) | ❌ | Barcode / EAN number | ⚪ |
| `categoryId` | UUID (FK → Category) | ❌ | Reference to Category | ⚪ |
| `brand` | VARCHAR(100) | ❌ | Brand name | ⚪ |
| `model` | VARCHAR(100) | ❌ | Model number | ⚪ |
| `hsn` | VARCHAR(10) | ✅ | HSN (goods) or SAC (services) code | ⚪ |
| `unit` | UUID (FK → Units) | ✅ | Unit of measurement reference | ⚪ |
| `type` | ENUM | ✅ | `Product` \| `Service` | 🟢 NEW |
| `salePrice` | DECIMAL(15,2) | ✅ | Default selling price (ex-GST) | ⚪ |
| `purchasePrice` | DECIMAL(15,2) | ❌ | Cost price (ex-GST) | ⚪ |
| `stock` | DECIMAL(15,3) | ❌ | Current quantity on hand (auto-updated by transactions) | ⚪ |
| `minStock` | DECIMAL(15,3) | ❌ | Reorder level — triggers low-stock alert | ⚪ |
| `gst` | DECIMAL(5,2) | ✅ | GST rate: `0` \| `5` \| `12` \| `18` \| `28` | 🟡 FIX: add ENUM constraint |
| `cess` | DECIMAL(5,2) | ❌ | Cess rate — for tobacco, luxury goods etc. | 🟢 NEW |
| `expiry` | DATE | ❌ | Expiry date — perishables/pharma | ⚪ |
| `status` | ENUM | ✅ | `Active` \| `Inactive` | ⚪ |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |
| `createdBy` | UUID (FK → Staff) | ✅ | Staff member who created the record | 🟢 NEW |

---

### 4. Categories, Godowns & Units

#### 4a. Categories

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `name` | VARCHAR(100) | ✅ | Category name | ⚪ |
| `type` | ENUM | ✅ | `Inventory` \| `Income` \| `Expense` | ⚪ |

#### 4b. Godowns / Warehouses

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `name` | VARCHAR(100) | ✅ | Godown/warehouse name | ⚪ |
| `location` | TEXT | ❌ | Physical address or location code | ⚪ |
| `status` | ENUM | ✅ | `Active` \| `Inactive` | 🟢 NEW |

#### 4c. Units of Measurement

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `name` | VARCHAR(50) | ✅ | Full name e.g. `Kilograms` | ⚪ |
| `shortName` | VARCHAR(10) | ✅ | Abbreviation e.g. `KG` | ⚪ |

---

## 💰 Transactions (Sales & Purchases)

### 5. Sales & Purchase Documents

> **`partyName` has been removed.** It was a denormalised field that caused stale data. Retrieve the party name via JOIN on `partyId` at query/display time.

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Document UUID | ⚪ |
| `docNumber` | VARCHAR(30) | ✅ | Human-readable sequential number e.g. `INV-0042` | 🟢 NEW |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `type` | ENUM | ✅ | `Invoice` \| `Estimate` \| `Order` \| `PurchaseBill` \| `CreditNote` \| `DebitNote` \| `Return` | ⚪ |
| `date` | DATE | ✅ | Transaction / document date | ⚪ |
| `dueDate` | DATE | ❌ | Payment due date | ⚪ |
| `partyId` | UUID (FK → Party) | ✅ | Reference to Party — **name fetched via JOIN** | 🟡 FIX: `partyName` removed |
| `taxCalcType` | ENUM | ✅ | `Exclusive` (tax added on top) \| `Inclusive` (tax within price) | 🟡 FIX: renamed from `gstType` |
| `placeOfSupply` | VARCHAR(50) | ✅ | Place of supply for **this document** — overrides Party default | 🟢 NEW |
| `currency` | CHAR(3) | ✅ | ISO 4217 currency code e.g. `INR` | 🟢 NEW |
| `exchangeRate` | DECIMAL(10,4) | ❌ | Rate vs. INR — required when `currency != INR` | 🟢 NEW |
| `subtotal` | DECIMAL(15,2) | ✅ | Sum of `qty x price` across all line items | ⚪ |
| `discountAmt` | DECIMAL(15,2) | ✅ | Total discount amount | ⚪ |
| `taxableValue` | DECIMAL(15,2) | ✅ | `subtotal - discountAmt` — base for tax calculation | ⚪ |
| `cgst` | DECIMAL(15,2) | ✅ | CGST amount — intra-state supply | 🟢 NEW |
| `sgst` | DECIMAL(15,2) | ✅ | SGST amount — intra-state supply | 🟢 NEW |
| `igst` | DECIMAL(15,2) | ✅ | IGST amount — inter-state / overseas supply | 🟢 NEW |
| `cess` | DECIMAL(15,2) | ❌ | Cess amount if applicable | 🟢 NEW |
| `taxAmt` | DECIMAL(15,2) | ✅ | Total tax = `cgst + sgst + igst + cess` (computed/derived) | 🟡 FIX: now derived |
| `grandTotal` | DECIMAL(15,2) | ✅ | `taxableValue + taxAmt` | ⚪ |
| `amountPaid` | DECIMAL(15,2) | ✅ | Total collected/paid so far | ⚪ |
| `balanceDue` | DECIMAL(15,2) | ✅ | `grandTotal - amountPaid` | ⚪ |
| `paymentMode` | ENUM | ❌ | `Cash` \| `Bank` \| `UPI` \| `Cheque` \| `Credit` | ⚪ |
| `status` | ENUM | ✅ | `Draft` \| `Confirmed` \| `Paid` \| `Partial` \| `Overdue` \| `Cancelled` | 🟡 FIX: `Cancelled` added |
| `linkedDocId` | UUID (FK → Document) | ❌ | Original document — for Returns / Credit Notes | 🟢 NEW |
| `godownId` | UUID (FK → Godown) | ❌ | Dispatch godown | 🟢 NEW |
| `remarks` | TEXT | ❌ | Internal notes | ⚪ |
| `terms` | TEXT | ❌ | Terms and conditions printed on document | ⚪ |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |
| `createdBy` | UUID (FK → Staff) | ✅ | Staff member who created | 🟢 NEW |
| `updatedBy` | UUID (FK → Staff) | ❌ | Staff member who last modified | 🟢 NEW |

---

### 6. Document Line Items

> For **relational databases**, line items are a **separate child table** with `documentId` as a foreign key — not an embedded array. The array form is valid for NoSQL (Firestore/MongoDB) only.

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique line item identifier | 🟢 NEW |
| `documentId` | UUID (FK → Document) | ✅ | Parent document reference | 🟢 NEW |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `itemId` | UUID (FK → Item) | ❌ | Inventory item reference — `NULL` for free-text items | ⚪ |
| `name` | VARCHAR(200) | ✅ | Item name **snapshot** at time of invoice | ⚪ |
| `description` | TEXT | ❌ | Additional details / specifications | ⚪ |
| `hsn` | VARCHAR(10) | ✅ | HSN/SAC code **snapshot** at time of invoice | 🟢 NEW |
| `qty` | DECIMAL(15,3) | ✅ | Quantity | ⚪ |
| `unit` | VARCHAR(10) | ✅ | Unit of measurement (snapshot) | ⚪ |
| `price` | DECIMAL(15,2) | ✅ | Unit price at time of invoice (ex-GST) | ⚪ |
| `discount` | DECIMAL(5,2) | ❌ | Line-item discount percentage | ⚪ |
| `gst` | DECIMAL(5,2) | ✅ | GST rate applied to this line | ⚪ |
| `taxableValue` | DECIMAL(15,2) | ✅ | `(qty x price) x (1 - discount/100)` | ⚪ |
| `cgst` | DECIMAL(15,2) | ✅ | CGST for this line item | 🟢 NEW |
| `sgst` | DECIMAL(15,2) | ✅ | SGST for this line item | 🟢 NEW |
| `igst` | DECIMAL(15,2) | ✅ | IGST for this line item | 🟢 NEW |
| `cess` | DECIMAL(15,2) | ❌ | Cess for this line item | 🟢 NEW |
| `taxAmt` | DECIMAL(15,2) | ✅ | `cgst + sgst + igst + cess` (computed/derived) | 🟡 FIX: now derived |
| `total` | DECIMAL(15,2) | ✅ | `taxableValue + taxAmt` | ⚪ |
| `sortOrder` | INTEGER | ✅ | Display order within the document | 🟢 NEW |

---

## 🏦 Finance & Cash

### 7. Cash & Bank Accounts

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique account identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `name` | VARCHAR(100) | ✅ | Display name e.g. `HDFC Current A/C` | ⚪ |
| `type` | ENUM | ✅ | `Bank` \| `Cash` | ⚪ |
| `bankName` | VARCHAR(100) | ❌ | Bank name e.g. `HDFC`, `SBI` | 🟢 NEW |
| `accNumber` | VARCHAR(20) | ❌ | Bank account number — required when `type = Bank` | ⚪ |
| `ifsc` | CHAR(11) | ❌ | IFSC code — required when `type = Bank` | ⚪ |
| `openingBalance` | DECIMAL(15,2) | ✅ | Balance when account was created | ⚪ |
| `openingBalanceDate` | DATE | ✅ | Effective date of opening balance | 🟢 NEW |
| `currentBalance` | DECIMAL(15,2) | ✅ | Real-time computed balance | ⚪ |
| `status` | ENUM | ✅ | `Active` \| `Inactive` \| `Frozen` | 🟢 NEW |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |

---

### 8. Ledger Transactions

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique transaction identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `cashBankAccountId` | UUID (FK → CashBankAccount) | ✅ | Account reference — was ambiguous `accountId` | 🟡 FIX: renamed |
| `date` | DATE | ✅ | Transaction date | ⚪ |
| `type` | ENUM | ✅ | `Deposit` \| `Withdrawal` \| `Transfer` | ⚪ |
| `amount` | DECIMAL(15,2) | ✅ | Transaction amount (always positive) | ⚪ |
| `reference` | VARCHAR(100) | ❌ | Bill number, Cheque number, or UTR | ⚪ |
| `linkedDocId` | UUID (FK → Document) | ❌ | Linked invoice/bill — for reconciliation | 🟢 NEW |
| `partyId` | UUID (FK → Party) | ❌ | Party reference if transaction is party-related | 🟢 NEW |
| `remarks` | TEXT | ❌ | Narration / note | ⚪ |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `createdBy` | UUID (FK → Staff) | ✅ | Staff member who created | 🟢 NEW |

---

## 🛠️ System

### 9. Staff & Permissions

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique staff identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `name` | VARCHAR(100) | ✅ | Full employee name | ⚪ |
| `role` | ENUM | ✅ | `Admin` \| `Manager` \| `Staff` \| `Viewer` | 🟡 FIX: `Manager` added |
| `email` | VARCHAR(200) | ✅ | Login email — unique per company | ⚪ |
| `mobile` | VARCHAR(15) | ❌ | Contact mobile number | 🟢 NEW |
| `permissions` | JSON | ❌ | Granular module-level overrides (role defaults apply otherwise) | 🟢 NEW |
| `status` | ENUM | ✅ | `Active` \| `Inactive` | ⚪ |
| `lastLogin` | DATETIME | ❌ | Most recent login timestamp | 🟢 NEW |
| `createdAt` | DATETIME | ✅ | Record creation timestamp (UTC) | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |

---

### 10. Settings & Preferences *(NEW — was entirely missing)*

> One record per company. Controls invoice sequences, default behaviours, and UI preferences.

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique settings record identifier | 🟢 NEW |
| `companyId` | UUID (FK → Company) | ✅ | 1-to-1 relationship with Company | 🟢 NEW |
| `invoicePrefix` | VARCHAR(10) | ✅ | Prefix for invoice numbers e.g. `INV` | 🟢 NEW |
| `estimatePrefix` | VARCHAR(10) | ✅ | Prefix for estimates e.g. `EST` | 🟢 NEW |
| `orderPrefix` | VARCHAR(10) | ✅ | Prefix for orders e.g. `ORD` | 🟢 NEW |
| `invoiceStartNumber` | INTEGER | ✅ | Starting sequence number | 🟢 NEW |
| `defaultTaxCalcType` | ENUM | ✅ | `Exclusive` \| `Inclusive` | 🟢 NEW |
| `defaultPaymentTerms` | VARCHAR(50) | ❌ | Default credit period for new parties | 🟢 NEW |
| `invoiceFooterText` | TEXT | ❌ | Default footer/terms text on invoices | 🟢 NEW |
| `enableLowStockAlert` | BOOLEAN | ✅ | Toggle low-stock notifications | 🟢 NEW |
| `enableCreditLimitCheck` | BOOLEAN | ✅ | Block invoice if credit limit exceeded | 🟢 NEW |
| `timezone` | VARCHAR(50) | ✅ | e.g. `Asia/Kolkata` | 🟢 NEW |
| `dateFormat` | VARCHAR(20) | ✅ | e.g. `DD/MM/YYYY` | 🟢 NEW |
| `updatedAt` | DATETIME | ✅ | Last modification timestamp (UTC) | 🟢 NEW |
| `updatedBy` | UUID (FK → Staff) | ✅ | Staff member who last changed settings | 🟢 NEW |

---

### 11. Audit Logs

| Field | Type | Required | Description | Status |
| :--- | :--- | :---: | :--- | :---: |
| `id` | UUID | ✅ | Unique log entry identifier | ⚪ |
| `companyId` | UUID (FK → Company) | ✅ | **Tenant isolation key** | 🟢 NEW |
| `userId` | UUID (FK → Staff) | ✅ | Staff member who performed the action | 🟡 FIX: explicit FK |
| `action` | VARCHAR(50) | ✅ | Action code e.g. `INVOICE_CREATED`, `PARTY_UPDATED` | 🟡 FIX: use codes, not free text |
| `module` | ENUM | ✅ | `Sales` \| `Purchase` \| `Inventory` \| `Finance` \| `Parties` \| `Settings` \| `Staff` | 🟡 FIX: use ENUM |
| `entityId` | UUID | ❌ | ID of the affected record | 🟢 NEW |
| `timestamp` | DATETIME | ✅ | When the action occurred (UTC) | ⚪ |
| `ipAddress` | VARCHAR(45) | ❌ | Client IP address (supports IPv6) | ⚪ |
| `deviceInfo` | TEXT | ❌ | User-agent / device details | ⚪ |
| `prevState` | JSON | ❌ | Record snapshot **before** the change | 🟡 FIX: extracted from buried `metadata` blob |
| `newState` | JSON | ❌ | Record snapshot **after** the change | 🟢 NEW |

---

## 🔗 Entity Relationship Summary

All schemas share `companyId` as a partition key for tenant isolation.

| From | To | Relationship | On Delete |
| :--- | :--- | :--- | :--- |
| `Document` | `Party` | Many → One | `RESTRICT` |
| `Document` | `Staff` (createdBy) | Many → One | `SET NULL` |
| `LineItem` | `Document` | Many → One | `CASCADE` |
| `LineItem` | `InventoryItem` | Many → One | `SET NULL` (allow archived items) |
| `LedgerTransaction` | `CashBankAccount` | Many → One | `RESTRICT` |
| `LedgerTransaction` | `Document` | Many → One | `SET NULL` |
| `LedgerTransaction` | `Party` | Many → One | `SET NULL` |
| `InventoryItem` | `Category` | Many → One | `SET NULL` |
| `Staff` | `Company` | Many → One | `CASCADE` |
| `Settings` | `Company` | One → One | `CASCADE` |
| `AuditLog` | `Staff` | Many → One | `SET NULL` |

---

*NowBilling24 Database Schema v2.0 — Last revised 16 March 2026*