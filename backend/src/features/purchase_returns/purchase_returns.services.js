import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { recordStockTransaction } from "../inventory/inventory.services.js";

export const addPurchaseReturn = async (returnData) => {
    if (!returnData.company_id) {
        throw new Error("Company ID is required for addPurchaseReturn");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id, return_number, bill_id, supplier_id, date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, items, created_by
        } = returnData;

        const result = await client.query(
            `INSERT INTO purchase_returns (
                company_id, return_number, bill_id, supplier_id, date, supplier_name, mobile, 
                gst_type, subtotal, tax_amount, grand_total, status, remark, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) 
            RETURNING *`,
            [company_id, return_number, bill_id || null, supplier_id || null, date || new Date(), supplier_name, mobile, gst_type, subtotal, tax_amount, grand_total, status || 'Confirmed', remark, created_by || null]
        );

        const newReturn = result.rows[0];

        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO purchase_return_items (
                        return_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [newReturn.id, item.item_id || item.itemId, item.name, item.description, item.qty, item.unit, item.price, item.discount, item.gst, item.taxable_amount, item.total_amount]
                );

                // Update Stock and Record Ledger (Purchase Return decreases stock)
                if (item.item_id || item.itemId) {
                    await recordStockTransaction(client, {
                        company_id,
                        item_id: item.item_id || item.itemId,
                        godown_id: returnData.godown_id || null,
                        date: date || new Date().toISOString().split('T')[0],
                        type: 'PURCHASE_RETURN',
                        qty: -item.qty, // Negative for Purchase Return
                        unit_cost: item.price || 0,
                        reference: return_number,
                        linked_doc_id: newReturn.id,
                        remarks: `Returned via Purchase Return ${return_number}`,
                        created_by
                    });
                }
            }
        }

        // Ledger Entry: Debit the Party (reduces our payable)
        await addLedgerEntry(client, {
            company_id,
            party_id: supplier_id,
            date: date || new Date(),
            voucher_type: 'Purchase Return',
            voucher_number: return_number,
            debit: grand_total,
            credit: 0,
            remarks: `Purchase Return created: ${return_number}`,
            created_by
        });

        await client.query('COMMIT');
        return newReturn;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getPurchaseReturns = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required for getPurchaseReturns");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM purchase_returns WHERE company_id = $1 AND (return_number ILIKE $2 OR supplier_name ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM purchase_returns WHERE company_id = $1 AND (return_number ILIKE $2 OR supplier_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
