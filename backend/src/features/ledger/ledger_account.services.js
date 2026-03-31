import pool from "../../config/db.js";

/**
 * Add an entry to the ledger_transactions_account table.
 * @param {Object} client - DB client for transaction support.
 * @param {Object} entry - Entry data.
 */
export const addLedgerAccountEntry = async (client, entry) => {
    const db = client || pool;
    const {
        company_id,
        cash_bank_account_id,
        date,
        type,
        amount,
        reference,
        party_id,
        remarks,
        created_by
    } = entry;

    const query = `
        INSERT INTO ledger_transactions_account (
            company_id, cash_bank_account_id, date, type, amount, 
            reference, party_id, remarks, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
    `;

    const params = [
        company_id,
        cash_bank_account_id,
        date || new Date(),
        type,
        amount,
        reference,
        party_id,
        remarks,
        created_by
    ];


    const result = await db.query(query, params);
    return result.rows[0];
};

/**
 * Get ledger entries for a specific account.
 */
export const getLedgerAccountEntries = async ({ companyId, accountId, startDate, endDate, search = '' }) => {
    try {
        let query = `
            SELECT l.*, p.name as party_name, a.name as account_name
            FROM ledger_transactions_account l
            JOIN accounts a ON l.cash_bank_account_id = a.id
            LEFT JOIN parties p ON l.party_id = p.id
            WHERE l.company_id = $1
        `;
        const params = [companyId];
        let paramCount = 1;

        if (accountId && accountId !== 'All') {
            paramCount++;
            query += ` AND l.cash_bank_account_id = $${paramCount}`;
            params.push(accountId);
        }

        if (startDate) {
            paramCount++;
            query += ` AND l.date >= $${paramCount}`;
            params.push(startDate);
        }

        if (endDate) {
            paramCount++;
            query += ` AND l.date <= $${paramCount}`;
            params.push(endDate);
        }

        if (search) {
            paramCount++;
            query += ` AND (l.reference ILIKE $${paramCount} OR l.remarks ILIKE $${paramCount} OR p.name ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }

        query += ` ORDER BY l.date ASC, l.created_at ASC`;

        const result = await pool.query(query, params);
        return result.rows;
    } catch (err) {
        throw err;
    }
};
