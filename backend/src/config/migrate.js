import pool from "./db.js";
import dotenv from "dotenv";

dotenv.config();

const createUsersTable = async () => {
    const query = `
        CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(200) NOT NULL,
            email VARCHAR(200) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );
    `;

    try {
        await pool.query(query);
        console.log("✅ Users table created successfully");
    } catch (error) {
        console.error("❌ Error creating users table:", error.message);
    } finally {
        await pool.end();
        process.exit(0);
    }
};

createUsersTable();
