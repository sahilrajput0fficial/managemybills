-- update_stock_enum.sql
ALTER TYPE public.stock_txn_type_enum ADD VALUE IF NOT EXISTS 'INITIAL';
ALTER TYPE public.stock_txn_type_enum ADD VALUE IF NOT EXISTS 'ADJUSTMENT_IN';
ALTER TYPE public.stock_txn_type_enum ADD VALUE IF NOT EXISTS 'ADJUSTMENT_OUT';
ALTER TYPE public.stock_txn_type_enum ADD VALUE IF NOT EXISTS 'TRANSFER_IN';
ALTER TYPE public.stock_txn_type_enum ADD VALUE IF NOT EXISTS 'SALES';
ALTER TYPE public.stock_txn_type_enum ADD VALUE IF NOT EXISTS 'TRANSFER_OUT';
