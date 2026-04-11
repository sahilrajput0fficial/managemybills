import pool from "../../config/db.js";
import { updateInvoiceBalance } from "../invoices/invoices.services.js";
import { updatePurchaseBillBalance } from "../purchase_bills/purchase_bills.services.js";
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
            purchaseId,
            createdBy,
            ledgerTxnId, // optional, if already created (e.g. from invoices.services.js)
            isOutgoing // flag to distinguish Receipt (Payment In) vs Payment Made (Payment Out)
        } = paymentData;

        let finalLedgerTxnId = ledgerTxnId;

        // 1. Create Ledger Entry if not provided
        if (!finalLedgerTxnId) {
            const ledgerEntry = await addLedgerEntry(db, {
                company_id: companyId,
                party_id: partyId,
                date: date || new Date(),
                voucher_type: isOutgoing ? 'Payment Out' : 'Payment',
                voucher_number: referenceNumber,
                debit: isOutgoing ? amount : 0,
                credit: isOutgoing ? 0 : amount,
                remarks: notes || `Payment ${isOutgoing ? 'made' : 'received'}: ${referenceNumber}`,
                created_by: createdBy
            });
            finalLedgerTxnId = ledgerEntry.id;
        }

        let actualInvoiceId = isOutgoing ? null : invoiceId;
        let actualPurchaseInvoice = purchaseId || (isOutgoing ? invoiceId : null);

        // 2. Insert into Payments Table
        const query = `
            INSERT INTO payments (
                company_id, party_id, account_id, reference_number, date, 
                amount, payment_method, notes, invoice_id, ledger_txn_id, created_by, purchase_invoice, type
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING *
        `;

        const values = [
            companyId, partyId, accountId, referenceNumber, date, 
            amount, paymentMethod, notes, actualInvoiceId, finalLedgerTxnId, createdBy, actualPurchaseInvoice,
            isOutgoing ? 'Out' : 'In'
        ];
        const result = await db.query(query, values);

        // 3. Update Invoice Balance if Linked
        if (actualInvoiceId) {
            // Receipt against Sales Invoice
            await updateInvoiceBalance(db, actualInvoiceId, amount);
        }
        if (actualPurchaseInvoice) {
            // Payment against Purchase Bill
            await updatePurchaseBillBalance(db, actualPurchaseInvoice, amount);
        }

        // 4. Update Account Balance if Account Selected
        if (accountId) {
            const updateAmount = isOutgoing ? -Math.abs(amount) : Math.abs(amount);
            await updateAccountBalance(db, accountId, updateAmount);

            // 5. Register in ledger_transactions_account (Account Ledger)
            await addLedgerAccountEntry(db, {
                company_id: companyId,
                cash_bank_account_id: accountId,
                date: date || new Date(),
                type: isOutgoing ? 'Withdrawal' : 'Deposit',
                amount: Math.abs(amount),
                reference: referenceNumber,
                party_id: partyId,
                remarks: notes || `Payment ${isOutgoing ? 'made' : 'received'}: ${referenceNumber}`,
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
export async function getPayments({ 
    companyId, 
    page = 1, 
    limit = 10, 
    search = '', 
    partyId = '', 
    type = '',
    invoiceId = '',
    purchaseId = ''
}) {
    const offset = (page - 1) * limit;
    
    let totalQuery = 'SELECT COUNT(*) FROM payments WHERE company_id = $1 AND (reference_number ILIKE $2 OR notes ILIKE $2)';
    let dataQuery = `
        SELECT 
            p.*,
            c.name as party_name,
            a.name as account_name,
            inv.invoice_number as linked_invoice_number,
            pb.bill_number as linked_bill_number
        FROM payments p
        LEFT JOIN parties c ON p.party_id = c.id
        LEFT JOIN accounts a ON p.account_id = a.id
        LEFT JOIN invoices inv ON p.invoice_id = inv.id
        LEFT JOIN purchase_bills pb ON p.purchase_invoice = pb.id
        WHERE p.company_id = $1 
        AND (p.reference_number ILIKE $2 OR p.notes ILIKE $2)
    `;
    const params = [companyId, `%${search}%`];
    let paramCount = 2;

    if (partyId) {
        paramCount++;
        totalQuery += ` AND party_id = $${paramCount}`;
        dataQuery += ` AND p.party_id = $${paramCount}`;
        params.push(partyId);
    }

    if (type) {
        paramCount++;
        totalQuery += ` AND type = $${paramCount}`;
        dataQuery += ` AND p.type = $${paramCount}`;
        params.push(type);
    }
    
    if (invoiceId) {
        paramCount++;
        totalQuery += ` AND invoice_id = $${paramCount}`;
        dataQuery += ` AND p.invoice_id = $${paramCount}`;
        params.push(invoiceId);
    }

    if (purchaseId) {
        paramCount++;
        totalQuery += ` AND purchase_invoice = $${paramCount}`;
        dataQuery += ` AND p.purchase_invoice = $${paramCount}`;
        params.push(purchaseId);
    }

    dataQuery += ` ORDER BY p.date DESC, p.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    
    // Total count query
    const totalResult = await pool.query(totalQuery, params);

    // Data query with joins
    const itemsResult = await pool.query(dataQuery, [...params, limit, offset]);

    return {
        items: itemsResult.rows,
        totalCount: parseInt(totalResult.rows[0].count) || 0
    };
}

