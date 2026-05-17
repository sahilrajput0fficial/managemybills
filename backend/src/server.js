import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import pool from "./config/db.js";
import { purgeItemAtInterval } from "./features/recycle_bin/recycle_bin.services.js";


const PORT = process.env.PORT || 3000;

pool.on('error', (err) => {
    console.error('Unexpected error on idle database client', err);
});

pool.query("SELECT NOW()", (err, res) => {
    if (err) {
        console.error("Database connection error:", err.stack);
    } else {
        console.log("Database connected successfully at:", res.rows[0].now);
    }
});

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    // Daily Auto-Purge for Recycle Bin (every 24 hours)
    purgeItemAtInterval();
    
});
