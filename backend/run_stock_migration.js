import pkg from 'pg';
const { Pool } = pkg;
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend directory
dotenv.config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function runMigration() {
    const argPath = process.argv[2];
    const sqlPath = argPath ? path.resolve(process.cwd(), argPath) : path.join(__dirname, '../migration_stock_ledger.sql');
    
    if (!fs.existsSync(sqlPath)) {
        console.error(`SQL file not found: ${sqlPath}`);
        process.exit(1);
    }
    
    const sql = fs.readFileSync(sqlPath, 'utf8');

    const client = await pool.connect();
    try {
        console.log('Running Stock Ledger migration...');
        // Remove comments and split by semicolon to run statements separately if needed,
        // but typically pg.query can run multiple statements.
        await client.query(sql);
        console.log('Stock Ledger Migration successful!');
    } catch (err) {
        console.error('Stock Ledger Migration failed:', err);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

runMigration();
