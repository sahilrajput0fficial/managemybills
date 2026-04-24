-- Supabase Database Schema for managemybills
-- Centralized Source of Truth

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum Types
DO $$ BEGIN
    CREATE TYPE account_status_enum AS ENUM ('Active', 'Inactive', 'Frozen');
    CREATE TYPE account_type_enum AS ENUM ('Bank', 'Cash', 'Digital Wallet', 'Others');
    CREATE TYPE balance_type_enum AS ENUM ('Dr', 'Cr');
    CREATE TYPE category_type_enum AS ENUM ('Inventory', 'Income', 'Expense');
    CREATE TYPE company_type_enum AS ENUM ('Retail', 'Service', 'Manufacturing', 'Wholesale', 'Services');
    CREATE TYPE document_status_enum AS ENUM ('Draft', 'Confirmed', 'Paid', 'Partial', 'Overdue', 'Cancelled');
    CREATE TYPE document_type_enum AS ENUM ('Invoice', 'Estimate', 'Order', 'PurchaseBill', 'CreditNote', 'DebitNote', 'Return');
    CREATE TYPE income_expense_type_enum AS ENUM ('Income', 'Expense');
    CREATE TYPE item_status_enum AS ENUM ('Active', 'Inactive');
    CREATE TYPE item_type_enum AS ENUM ('Product', 'Service');
    CREATE TYPE ledger_transaction_type_enum AS ENUM ('Deposit', 'Withdrawal', 'Transfer');
    CREATE TYPE party_status_enum AS ENUM ('Active', 'Inactive');
    CREATE TYPE party_type_enum AS ENUM ('Customer', 'Supplier', 'Both');
    CREATE TYPE payment_method_enum AS ENUM ('Cash', 'Bank', 'UPI', 'Cheque', 'Card', 'Online');
    CREATE TYPE payment_mode_enum AS ENUM ('Cash', 'Bank Transfer', 'UPI', 'Cheque', 'Credit');
    CREATE TYPE reg_type_enum AS ENUM ('Unregistered', 'Regular', 'Composition', 'SEZ', 'Overseas');
    CREATE TYPE staff_role_enum AS ENUM ('Admin', 'Manager', 'Staff', 'Viewer');
    CREATE TYPE staff_status_enum AS ENUM ('Active', 'Inactive');
    CREATE TYPE stock_txn_type_enum AS ENUM ('Purchase', 'Sale', 'ReturnIn', 'ReturnOut', 'Adjustment', 'TransferIn', 'TransferOut', 'INITIAL', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'TRANSFER_IN', 'TRANSFER_OUT', 'SALE');
    CREATE TYPE tax_calc_type_enum AS ENUM ('Exclusive', 'Inclusive');
    CREATE TYPE warehouse_status_enum AS ENUM ('Active', 'Inactive');
    CREATE TYPE subscription_type_enum AS ENUM ('active', 'inactive');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. Users & Profiles
create table if not exists public.users (
  id uuid not null default gen_random_uuid (),
  name character varying(200) not null,
  email character varying(200) not null,
  password_hash character varying(255) null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  plan integer null default 1,
  subscription_status public.subscription_type_enum null default 'active'::subscription_type_enum,
  constraint users_pkey primary key (id),
  constraint users_email_key unique (email)
) TABLESPACE pg_default;

create index IF not exists idx_users_plan on public.users using btree (plan) TABLESPACE pg_default;

-- 2. Companies
create table if not exists public.companies (
  id uuid not null default gen_random_uuid (),
  name character varying(200) not null,
  gstin character(15) null,
  address text not null,
  logo_url character varying(500) null,
  type public.company_type_enum not null,
  currency character(3) not null,
  financial_year_start date not null,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  user_fk uuid not null,
  invoice_settings jsonb null,
  constraint companies_pkey primary key (id),
  constraint companies_user_fk_fkey foreign KEY (user_fk) references auth.users (id) on delete CASCADE,
  constraint companies_gstin_check check (
    (
      (gstin is null)
      or (gstin = 'Unregistered'::bpchar)
      or (
        gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'::text
      )
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_companies_name on public.companies using btree (name) TABLESPACE pg_default;

create index IF not exists idx_companies_gstin on public.companies using btree (gstin) TABLESPACE pg_default;

create trigger update_companies_updated_at BEFORE
update on companies for EACH row
execute FUNCTION update_updated_at_column ();

-- 3. Master Data (Scoped to Company)

--Units Table
create table if not exists public.units (
  id uuid not null default gen_random_uuid (),
  company_id uuid not null,
  name character varying(50) not null,
  short_name character varying(10) not null,
  constraint units_pkey primary key (id),
  constraint fk_units_company foreign KEY (company_id) references companies (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_units_company on public.units using btree (company_id) TABLESPACE pg_default;

--categories table
create table if not exists public.categories (
  id uuid not null default gen_random_uuid (),
  company_id uuid not null,
  name character varying(100) not null,
  type public.category_type_enum not null,
  status public.item_status_enum null default 'Active'::item_status_enum,
  total_items smallint null default '0'::smallint,
  constraint categories_pkey primary key (id),
  constraint fk_category_company foreign KEY (company_id) references companies (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_categories_company on public.categories using btree (company_id) TABLESPACE pg_default;


-- brands table
create table if not exists public.brands (
  id bigint generated by default as identity not null,
  created_at timestamp with time zone not null default now(),
  name character varying not null,
  status public.party_status_enum not null,
  company_id uuid null,
  total_items integer null default 0,
  constraint brands_pkey primary key (id),
  constraint brands_company_id_fkey foreign KEY (company_id) references companies (id)
) TABLESPACE pg_default;

-- models table
create table if not exists public.models (
  id uuid not null default gen_random_uuid (),
  company_id uuid not null,
  name character varying(255) not null,
  status character varying(50) null default 'Active'::character varying,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint models_pkey primary key (id),
  constraint unique_company_model unique (company_id, name),
  constraint models_company_id_fkey foreign KEY (company_id) references companies (id) on delete CASCADE
) TABLESPACE pg_default;

--godowns table
create table if not exists public.godowns (
  id uuid not null default gen_random_uuid (),
  company_id uuid not null,
  name character varying(100) not null,
  location text null,
  status public.warehouse_status_enum not null default 'Active'::warehouse_status_enum,
  constraint godowns_pkey primary key (id),
  constraint fk_godown_company foreign KEY (company_id) references companies (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_godowns_company on public.godowns using btree (company_id) TABLESPACE pg_default;

-- 4. Parties (Customers & Suppliers)
CREATE TABLE IF NOT EXISTS public.parties (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    type party_type_enum NOT NULL,
    name varchar NOT NULL,
    status party_status_enum DEFAULT 'Active',
    mobile varchar,
    email varchar,
    reg_type reg_type_enum NOT NULL,
    gstin bpchar,
    pan bpchar,
    place_of_supply varchar NOT NULL,
    payment_terms varchar,
    payment_mode payment_mode_enum,
    billing_address text,
    shipping_address text,
    opening_balance numeric,
    opening_balance_date date,
    balance_type balance_type_enum,
    credit_limit numeric DEFAULT 0,
    bank_name varchar,
    account_no varchar,
    ifsc_code varchar,
    remarks text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid REFERENCES auth.users(id),
    updated_by uuid REFERENCES auth.users(id)
);

-- 5. Items (Inventory)
CREATE TABLE IF NOT EXISTS public.items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name varchar NOT NULL,
    sku varchar,
    barcode varchar,
    category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
    brand_id bigint REFERENCES public.brands(id) ON DELETE SET NULL,
    brand varchar, -- Legacy string field
    model varchar,
    hsn varchar NOT NULL,
    unit_id uuid NOT NULL REFERENCES public.units(id),
    type item_type_enum NOT NULL,
    sale_price numeric NOT NULL,
    purchase_price numeric,
    stock numeric DEFAULT 0,
    min_stock numeric,
    gst numeric NOT NULL CHECK (gst IN (0, 5, 12, 18, 28)),
    cess numeric,
    expiry date,
    status item_status_enum DEFAULT 'Active',
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid REFERENCES auth.users(id)
);

-- 6. Accounts (Cash/Bank)
CREATE TABLE IF NOT EXISTS public.accounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name varchar NOT NULL,
    type account_type_enum NOT NULL,
    bank_name varchar,
    acc_number varchar,
    ifsc bpchar,
    opening_balance numeric DEFAULT 0,
    opening_balance_date date NOT NULL,
    current_balance numeric DEFAULT 0,
    status account_status_enum DEFAULT 'Active',
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

-- 7. Sales Documents
CREATE TABLE IF NOT EXISTS public.invoices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    invoice_number varchar NOT NULL,
    date date DEFAULT CURRENT_DATE,
    due_date date,
    customer_id uuid REFERENCES public.parties(id),
    customer_name varchar NOT NULL,
    mobile varchar,
    gst_type varchar DEFAULT 'EXC',
    payment_mode varchar,
    account_id uuid REFERENCES public.accounts(id),
    subtotal numeric DEFAULT 0,
    total_taxable numeric DEFAULT 0,
    total_discount numeric DEFAULT 0,
    cgst numeric DEFAULT 0,
    sgst numeric DEFAULT 0,
    igst numeric DEFAULT 0,
    cess numeric DEFAULT 0,
    tax_amount numeric DEFAULT 0,
    grand_total numeric DEFAULT 0,
    amount_paid numeric DEFAULT 0,
    tds_amount numeric DEFAULT 0,
    balance_due numeric DEFAULT 0,
    place_of_supply varchar,
    status varchar DEFAULT 'confirmed',
    invoice_type varchar DEFAULT 'Sales',
    remark text,
    terms text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.invoice_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    item_id uuid REFERENCES public.items(id) ON DELETE SET NULL,
    name varchar NOT NULL,
    description text,
    hsn text,
    qty numeric DEFAULT 1,
    unit varchar,
    price numeric DEFAULT 0,
    discount_type varchar DEFAULT 'amount',
    discount_value numeric DEFAULT 0,
    discount numeric DEFAULT 0,
    gst numeric DEFAULT 0,
    cgst numeric DEFAULT 0,
    sgst numeric DEFAULT 0,
    igst numeric DEFAULT 0,
    cess numeric DEFAULT 0,
    taxable_amount numeric DEFAULT 0,
    total_amount numeric DEFAULT 0,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP
);

-- 8. Purchase Documents
CREATE TABLE IF NOT EXISTS public.purchase_bills (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    bill_number varchar NOT NULL,
    supplier_id uuid REFERENCES public.parties(id),
    supplier_name varchar,
    mobile varchar,
    date date DEFAULT CURRENT_DATE,
    due_date date,
    gst_type varchar DEFAULT 'EXC',
    payment_mode varchar DEFAULT 'Cash',
    account_id uuid REFERENCES public.accounts(id),
    subtotal numeric DEFAULT 0,
    tax_amount numeric DEFAULT 0,
    grand_total numeric DEFAULT 0,
    amount_paid numeric DEFAULT 0,
    tds_amount numeric DEFAULT 0,
    balance_due numeric DEFAULT 0,
    status varchar DEFAULT 'Confirmed',
    remark text,
    terms text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.purchase_bill_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    bill_id uuid NOT NULL REFERENCES public.purchase_bills(id) ON DELETE CASCADE,
    item_id uuid REFERENCES public.items(id),
    name varchar NOT NULL,
    description text,
    qty numeric DEFAULT 1,
    unit varchar,
    price numeric DEFAULT 0,
    discount numeric DEFAULT 0,
    gst numeric DEFAULT 0,
    taxable_amount numeric DEFAULT 0,
    total_amount numeric DEFAULT 0
);

-- 9. Finance & Stock Ledger
CREATE TABLE IF NOT EXISTS public.payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    account_id uuid REFERENCES public.accounts(id),
    party_id uuid NOT NULL REFERENCES public.parties(id),
    invoice_id uuid REFERENCES public.invoices(id),
    purchase_invoice uuid REFERENCES public.purchase_bills(id),
    ledger_txn_id uuid, -- Reference to ledger_transactions if needed
    date date DEFAULT CURRENT_DATE,
    amount numeric DEFAULT 0,
    type varchar DEFAULT 'In', -- 'In' or 'Out'
    payment_method varchar,
    reference_number varchar,
    notes text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.stock_ledger (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    item_id uuid NOT NULL REFERENCES public.items(id),
    godown_id uuid REFERENCES public.godowns(id),
    date date NOT NULL,
    type stock_txn_type_enum NOT NULL,
    qty numeric NOT NULL,
    unit_cost numeric,
    reference varchar,
    linked_doc_id uuid,
    remarks text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid NOT NULL REFERENCES auth.users(id)
);

-- 10. Ledger Transactions
CREATE TABLE IF NOT EXISTS public.ledger_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    party_id uuid NOT NULL REFERENCES public.parties(id),
    date date DEFAULT CURRENT_DATE,
    voucher_type varchar NOT NULL,
    voucher_number varchar,
    debit numeric DEFAULT 0,
    credit numeric DEFAULT 0,
    balance numeric DEFAULT 0,
    remarks text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    created_by uuid REFERENCES auth.users(id)
);

-- Sync Trigger: auth.users -> public.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, email, plan, subscription_status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    1,
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    name = COALESCE(EXCLUDED.name, public.users.name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated At Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON public.companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
