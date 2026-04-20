import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

const sql = `
ALTER TABLE sales_estimates 
ADD COLUMN IF NOT EXISTS cgst DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS sgst DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS igst DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS cess DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS place_of_supply VARCHAR(255),
ADD COLUMN IF NOT EXISTS total_discount DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_taxable DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tds_amount DECIMAL(15, 2) DEFAULT 0;

ALTER TABLE sales_estimate_items
ADD COLUMN IF NOT EXISTS cgst DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS sgst DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS igst DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS cess DECIMAL(15, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS hsn VARCHAR(20),
ADD COLUMN IF NOT EXISTS discount_type VARCHAR(20) DEFAULT 'percentage',
ADD COLUMN IF NOT EXISTS discount_value DECIMAL(15, 2) DEFAULT 0;
`;

async function run() {
    const client = await pool.connect();
    try {
        console.log('Running migration...');
        await client.query(sql);
        console.log('Migration successful!');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        client.release();
        await pool.end();
    }
}
run();
