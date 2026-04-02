import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { recordStockTransaction } from "../inventory/inventory.services.js";

export const addSalesReturn = async (returnData) => {
    if (!returnData.company_id) {
        throw new Error("Company ID is required for addSalesReturn");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id, return_number, customer_id, date, original_invoice_id,
            customer_name, mobile, gst_type, subtotal, tax_amount, grand_total,
            status, remark, items, created_by
        } = returnData;

        // Insert Return Header
        const result = await client.query(
            `INSERT INTO sales_returns (
                company_id, return_number, customer_id, date, original_invoice_id,
                customer_name, mobile, gst_type, subtotal, tax_amount, grand_total,
                status, remark, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) 
            RETURNING *`,
            [
                company_id, return_number, customer_id || null, 
                date || new Date().toISOString().split('T')[0],
                original_invoice_id || null, customer_name, mobile, gst_type || 'EXC',
                subtotal || 0, tax_amount || 0, grand_total || 0,
                status || 'confirmed', remark, created_by || null
            ]
        );

        const newReturn = result.rows[0];

        // Insert Return Items and Update Stock
        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO sales_return_items (
                        return_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [
                        newReturn.id,
                        item.item_id || item.itemId || null,
                        item.name,
                        item.description || '',
                        item.qty,
                        item.unit,
                        item.price,
                        item.discount || 0,
                        item.gst || 0,
                        item.taxable_amount || 0,
                        item.total_amount || 0
                    ]
                );

                // Update Stock and Record Ledger (Sales Return increases stock)
                if (item.item_id || item.itemId) {
                    await recordStockTransaction(client, {
                        company_id,
                        item_id: item.item_id || item.itemId,
                        godown_id: returnData.godown_id || null,
                        date: date || new Date().toISOString().split('T')[0],
                        type: 'SALE_RETURN',
                        qty: item.qty, // Positive for Sales Return
                        unit_cost: item.price || 0,
                        reference: return_number,
                        linked_doc_id: newReturn.id,
                        remarks: `Returned via Sales Return ${return_number}`,
                        created_by
                    });
                }
            }
        }

        // Ledger Entry: Credit the Party (reduces their receivable)
        await addLedgerEntry(client, {
            company_id,
            party_id: customer_id,
            date: date || new Date(),
            voucher_type: 'Sales Return',
            voucher_number: return_number,
            debit: 0,
            credit: grand_total,
            remarks: `Sales Return (Credit Note) created: ${return_number}`,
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

export const getSalesReturns = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required for getSalesReturns");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;
        
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM sales_returns WHERE company_id = $1 AND (return_number ILIKE $2 OR customer_name ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM sales_returns WHERE company_id = $1 AND (return_number ILIKE $2 OR customer_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
