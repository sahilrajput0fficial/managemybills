import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function setupPaymentsTable() {
  try {
    console.log('Creating payments table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.payments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
          account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
          party_id UUID NOT NULL REFERENCES public.parties(id) ON DELETE CASCADE,
          ledger_txn_id UUID REFERENCES public.ledger_transactions(id) ON DELETE SET NULL,
          invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
          date DATE NOT NULL DEFAULT CURRENT_DATE,
          amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
          payment_method VARCHAR(50),
          reference_number VARCHAR(100),
          notes TEXT,
          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES auth.users(id)
      );

      -- Index for faster lookups
      CREATE INDEX IF NOT EXISTS idx_payments_company ON public.payments(company_id);
      CREATE INDEX IF NOT EXISTS idx_payments_party ON public.payments(party_id);
      CREATE INDEX IF NOT EXISTS idx_payments_invoice ON public.payments(invoice_id);
      CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(date);
    `);
    console.log('Successfully set up payments table.');
  } catch (err) {
    console.error('Error setting up payments table:', err);
  } finally {
    await pool.end();
  }
}

setupPaymentsTable();
