import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function setupPurchasesModule() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('Creating purchase_orders table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES companies(id),
        order_number VARCHAR(100) NOT NULL,
        supplier_id UUID REFERENCES parties(id),
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        due_date DATE,
        supplier_name VARCHAR(255),
        mobile VARCHAR(20),
        gst_type VARCHAR(10) DEFAULT 'EXC',
        subtotal NUMERIC(15, 2) DEFAULT 0,
        tax_amount NUMERIC(15, 2) DEFAULT 0,
        grand_total NUMERIC(15, 2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Draft',
        remark TEXT,
        terms TEXT,
        created_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Creating purchase_order_items table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_order_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
        item_id UUID REFERENCES items(id),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        qty NUMERIC(12, 2) NOT NULL DEFAULT 1,
        unit VARCHAR(50),
        price NUMERIC(15, 2) NOT NULL DEFAULT 0,
        discount NUMERIC(10, 2) DEFAULT 0,
        gst NUMERIC(10, 2) DEFAULT 0,
        taxable_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
        total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0
      );
    `);

    console.log('Creating purchase_bills table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_bills (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES companies(id),
        bill_number VARCHAR(100) NOT NULL,
        supplier_id UUID REFERENCES parties(id),
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        due_date DATE,
        supplier_name VARCHAR(255),
        mobile VARCHAR(20),
        gst_type VARCHAR(10) DEFAULT 'EXC',
        payment_mode VARCHAR(50) DEFAULT 'Cash',
        amount_paid NUMERIC(15, 2) DEFAULT 0,
        subtotal NUMERIC(15, 2) DEFAULT 0,
        tax_amount NUMERIC(15, 2) DEFAULT 0,
        grand_total NUMERIC(15, 2) DEFAULT 0,
        tds_amount NUMERIC(15, 2) DEFAULT 0,
        balance_due NUMERIC(15, 2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Confirmed',
        remark TEXT,
        terms TEXT,
        created_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        account_id UUID REFERENCES accounts(id)
      );
    `);

    console.log('Creating purchase_bill_items table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_bill_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        bill_id UUID NOT NULL REFERENCES purchase_bills(id) ON DELETE CASCADE,
        item_id UUID REFERENCES items(id),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        qty NUMERIC(12, 2) NOT NULL DEFAULT 1,
        unit VARCHAR(50),
        price NUMERIC(15, 2) NOT NULL DEFAULT 0,
        discount NUMERIC(10, 2) DEFAULT 0,
        gst NUMERIC(10, 2) DEFAULT 0,
        taxable_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
        total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0
      );
    `);

    console.log('Creating purchase_returns table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_returns (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES companies(id),
        return_number VARCHAR(100) NOT NULL,
        bill_id UUID REFERENCES purchase_bills(id),
        supplier_id UUID REFERENCES parties(id),
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        supplier_name VARCHAR(255),
        mobile VARCHAR(20),
        gst_type VARCHAR(10) DEFAULT 'EXC',
        subtotal NUMERIC(15, 2) DEFAULT 0,
        tax_amount NUMERIC(15, 2) DEFAULT 0,
        grand_total NUMERIC(15, 2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Confirmed',
        remark TEXT,
        created_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Creating purchase_return_items table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_return_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        return_id UUID NOT NULL REFERENCES purchase_returns(id) ON DELETE CASCADE,
        item_id UUID REFERENCES items(id),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        qty NUMERIC(12, 2) NOT NULL DEFAULT 1,
        unit VARCHAR(50),
        price NUMERIC(15, 2) NOT NULL DEFAULT 0,
        discount NUMERIC(10, 2) DEFAULT 0,
        gst NUMERIC(10, 2) DEFAULT 0,
        taxable_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
        total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0
      );
    `);

    await client.query('COMMIT');
    console.log('Successfully completed Purchases Module setup.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error during Purchases Module setup:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

setupPurchasesModule();
