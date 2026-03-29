import pool from "../../config/db.js";

export const getLedgerEntries = async ({ companyId, partyId, startDate, endDate, partyType, search = '' }) => {
    try {
        let query = `
            SELECT l.*, p.name as party_name, p.type as party_type
            FROM ledger_transactions l
            JOIN parties p ON l.party_id = p.id
            WHERE l.company_id = $1
        `;
        const params = [companyId];
        let paramCount = 1;

        if (partyId && partyId !== 'All') {
            paramCount++;
            query += ` AND l.party_id = $${paramCount}`;
            params.push(partyId);
        }

        if (partyType && partyType !== 'All') {
            paramCount++;
            query += ` AND p.type = $${paramCount}`;
            params.push(partyType);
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
            query += ` AND (l.voucher_number ILIKE $${paramCount} OR p.name ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }

        query += ` ORDER BY l.date ASC, l.created_at ASC`;

        const result = await pool.query(query, params);
        return result.rows;
    } catch (err) {
        throw err;
    }
};

export const addLedgerEntry = async (client, entry) => {
    // client is expected to be a pool client if part of a transaction
    const db = client || pool;
    const {
        company_id,
        party_id,
        date,
        voucher_type,
        voucher_number,
        debit,
        credit,
        remarks,
        created_by
    } = entry;

    const query = `
        INSERT INTO ledger_transactions (
            company_id, party_id, date, voucher_type, voucher_number, 
            debit, credit, remarks, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
        RETURNING *
    `;
    const params = [
        company_id, party_id, date || new Date(),
        voucher_type, voucher_number,
        debit || 0, credit || 0,
        remarks, created_by
    ];

    const result = await db.query(query, params);
    return result.rows[0];
};
