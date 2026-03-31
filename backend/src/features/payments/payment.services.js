import pool from "../../config/db.js";
import { updateInvoiceBalance } from "../invoices/invoices.services.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { updateAccountBalance } from "../accounts/accounts.services.js";
import { addLedgerAccountEntry } from "../ledger/ledger_account.services.js";

/**
 * Record a payment (Invoice Payment or General Receipt)
 * @param {Object} client - DB Client for transactions (optional)
 * @param {Object} paymentData - Payment details
 */
export async function EntryPayment(client, paymentData) {
    const isTransArg = !!client;
    const db = client || await pool.connect();
    
    try {
        if (!isTransArg) await db.query('BEGIN');

        const {
            companyId,
            partyId,
            accountId,
            referenceNumber,
            date,
            amount,
            paymentMethod,
            notes,
            invoiceId,
            createdBy,
            ledgerTxnId // optional, if already created (e.g. from invoices.services.js)
        } = paymentData;

        let finalLedgerTxnId = ledgerTxnId;

        // 1. Create Ledger Entry if not provided
        if (!finalLedgerTxnId) {
            const ledgerEntry = await addLedgerEntry(db, {
                company_id: companyId,
                party_id: partyId,
                date: date || new Date(),
                voucher_type: 'Payment',
                voucher_number: referenceNumber,
                debit: 0,
                credit: amount,
                remarks: notes || `Payment received: ${referenceNumber}`,
                created_by: createdBy
            });
            finalLedgerTxnId = ledgerEntry.id;
        }

        // 2. Insert into Payments Table
        const query = `
            INSERT INTO payments (
                company_id, party_id, account_id, reference_number, date, 
                amount, payment_method, notes, invoice_id, ledger_txn_id, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *
        `;

        const values = [
            companyId, partyId, accountId, referenceNumber, date, 
            amount, paymentMethod, notes, invoiceId, finalLedgerTxnId, createdBy
        ];
        const result = await db.query(query, values);

        // 3. Update Invoice Balance if Linked
        if (invoiceId) {
            await updateInvoiceBalance(db, invoiceId, amount);
        }

        // 4. Update Account Balance if Account Selected
        if (accountId) {
            await updateAccountBalance(db, accountId, amount);

            // 5. Register in ledger_transactions_account (Account Ledger)
            await addLedgerAccountEntry(db, {
                company_id: companyId,
                cash_bank_account_id: accountId,
                date: date || new Date(),
                type: amount >= 0 ? 'Deposit' : 'Withdrawal',
                amount: Math.abs(amount),
                reference: referenceNumber,
                party_id: partyId,
                remarks: notes || `Payment ${amount >= 0 ? 'received' : 'made'}: ${referenceNumber}`,
                created_by: createdBy
            });
        }

        if (!isTransArg) await db.query('COMMIT');
        return result.rows[0];
    } catch (err) {
        if (!isTransArg) await db.query('ROLLBACK');
        throw err;
    } finally {
        if (!isTransArg) db.release();
    }
}


/**
 * Get payments with pagination and search
 */
export async function getPayments({ companyId, page = 1, limit = 10, search = '' }) {
    const offset = (page - 1) * limit;
    
    // Total count query
    const totalResult = await pool.query(
        'SELECT COUNT(*) FROM payments WHERE company_id = $1 AND (reference_number ILIKE $2 OR notes ILIKE $2)',
        [companyId, `%${search}%`]
    );

    // Data query with joins - FIXED table name from customers to parties
    const itemsResult = await pool.query(`
        SELECT 
            p.*,
            c.name as party_name,
            a.name as account_name
        FROM payments p
        LEFT JOIN parties c ON p.party_id = c.id
        LEFT JOIN accounts a ON p.account_id = a.id
        WHERE p.company_id = $1 
        AND (p.reference_number ILIKE $2 OR p.notes ILIKE $2)
        ORDER BY p.date DESC, p.created_at DESC
        LIMIT $3 OFFSET $4
    `, [companyId, `%${search}%`, limit, offset]);

    return {
        items: itemsResult.rows,
        totalCount: parseInt(totalResult.rows[0].count) || 0
    };
}

