import pool from "../../config/db.js";
import { createAccountValidator, updateAccountValidator } from "./accounts.validators.js";

export const createAccount = async (data) => {
    const { user_id, company_id, name, type, bank_name, acc_number, ifsc, opening_balance, opening_balance_date } = data;
    await createAccountValidator(data);
    
    const query = `
        INSERT INTO accounts (
            company_id, name, type, bank_name, acc_number, ifsc, 
            opening_balance, opening_balance_date, current_balance , created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,$10) 
        RETURNING *
    `;
    
    const result = await pool.query(query, [
        company_id, name, type, bank_name, acc_number, ifsc, 
        opening_balance || 0, opening_balance_date || new Date(), opening_balance || 0
    ]);
    
    return result.rows[0];
};

export const getAccounts = async (company_id) => {
    const query = `SELECT * FROM accounts WHERE company_id = $1 ORDER BY created_at DESC`;
    const result = await pool.query(query, [company_id]);
    return result.rows;
};

export const getAccountById = async (id) => {
    const query = `SELECT * FROM accounts WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

export const updateAccount = async (id, data) => {
    const { name, type, bank_name, acc_number, ifsc, status } = data;
    await updateAccountValidator(data);
    
    const query = `
        UPDATE accounts 
        SET name = $1, type = $2, bank_name = $3, acc_number = $4, ifsc = $5, status = $6, updated_at = CURRENT_TIMESTAMP
        WHERE id = $7 
        RETURNING *
    `;
    
    const result = await pool.query(query, [name, type, bank_name, acc_number, ifsc, status || 'Active', id]);
    return result.rows[0];
};

export const deleteAccount = async (id) => {
    const query = `DELETE FROM accounts WHERE id = $1 RETURNING *`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

/**
 * Updates an account's current balance
 * @param {Object} client - DB Client (for transaction support)
 * @param {string} accountId - The account ID
 * @param {number} amount - The amount to add (can be negative)
 */
export const updateAccountBalance = async (client, accountId, amount) => {
    const query = `
        UPDATE accounts 
        SET current_balance = current_balance + $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 
        RETURNING current_balance
    `;
    const result = await client.query(query, [amount, accountId]);
    return result.rows[0];
};





