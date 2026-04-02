-- migration_stock_ledger.sql

-- 1. Create stock transaction type enum
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stock_txn_type_enum') THEN
        CREATE TYPE public.stock_txn_type_enum AS ENUM (
            'SALE', 
            'PURCHASE', 
            'SALE_RETURN', 
            'PURCHASE_RETURN', 
            'ADJUSTMENT', 
            'TRANSFER', 
            'IN', 
            'OUT'
        );
    END IF;
END $$;

-- 2. Create stock_ledger table
CREATE TABLE IF NOT EXISTS public.stock_ledger (
  id uuid NOT NULL DEFAULT gen_random_uuid (),
  company_id uuid NOT NULL,
  item_id uuid NOT NULL,
  godown_id uuid NULL,
  date date NOT NULL,
  type public.stock_txn_type_enum NOT NULL,
  qty numeric(15, 3) NOT NULL,
  unit_cost numeric(15, 2) NULL,
  reference character varying(100) NULL,
  linked_doc_id uuid NULL,
  remarks text NULL,
  created_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by uuid NOT NULL,
  CONSTRAINT stock_ledger_pkey PRIMARY KEY (id),
  CONSTRAINT fk_stock_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE,
  CONSTRAINT fk_stock_created_by FOREIGN KEY (created_by) REFERENCES staff (id) ON DELETE RESTRICT,
  -- Note: linked_doc_id might refer to invoices, purchase_bills, or returns. 
  -- In some versions, there might be a unified 'documents' table.
  -- If 'documents' doesn't exist, this FK might need to be adjusted or made unconstrained.
  -- For now, we'll follow the user's provided schema.
  CONSTRAINT fk_stock_document FOREIGN KEY (linked_doc_id) REFERENCES documents (id) ON DELETE SET NULL,
  CONSTRAINT fk_stock_godown FOREIGN KEY (godown_id) REFERENCES godowns (id) ON DELETE SET NULL,
  CONSTRAINT fk_stock_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
);

-- 3. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_stock_company ON public.stock_ledger USING btree (company_id);
CREATE INDEX IF NOT EXISTS idx_stock_item ON public.stock_ledger USING btree (item_id);
CREATE INDEX IF NOT EXISTS idx_stock_date ON public.stock_ledger USING btree (date);
CREATE INDEX IF NOT EXISTS idx_stock_doc ON public.stock_ledger USING btree (linked_doc_id);
