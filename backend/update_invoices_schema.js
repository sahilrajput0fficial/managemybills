import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function updateSchema() {
  try {
    console.log('Adding account_id column to invoices table...');
    await pool.query(`
      ALTER TABLE invoices 
      ADD COLUMN IF NOT EXISTS account_id UUID REFERENCES accounts(id)
    `);
    console.log('Successfully added account_id column (if it was missing).');
  } catch (err) {
    console.error('Error updating schema:', err);
  } finally {
    await pool.end();
  }
}

updateSchema();
