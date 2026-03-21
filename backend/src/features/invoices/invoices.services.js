import pool from "../../config/db.js";

export const addInvoice = async (invoiceData) => {
    console.log(invoiceData);
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id,
            invoice_number,
            date,
            due_date,
            customer_name,
            mobile,
            gst_type,
            payment_mode,
            amount_paid,
            subtotal,
            totalTaxable,
            totalGST,
            grandTotal,
            status,
            remark,
            terms,
            items,
            created_by
        } = invoiceData;

        // Insert Invoice Header
        const invoiceResult = await client.query(
            `INSERT INTO invoices (
                company_id, invoice_number, date, due_date, customer_name, mobile, 
                gst_type, payment_mode, amount_paid, subtotal, tax_amount, 
                grand_total, tds_amount, balance_due, status, remark, terms, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) 
            RETURNING *`,
            [
                company_id, invoice_number, date, due_date, customer_name, mobile,
                gst_type, payment_mode, amount_paid, subtotal, totalGST,
                grandTotal, invoiceData.tdsAmt || 0, invoiceData.balanceDue || grandTotal,
                status, remark, terms, created_by
            ]
        );

        const newInvoice = invoiceResult.rows[0];

        // Insert Invoice Items
        for (const item of items) {
            await client.query(
                `INSERT INTO invoice_items (
                    invoice_id, item_id, name, description, qty, unit, 
                    price, discount, gst, taxable_amount, total_amount
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                [
                    newInvoice.id,
                    item.item_id || null, // from selected product if exists
                    item.name,
                    item.description || '',
                    item.qty,
                    item.unit,
                    item.price,
                    item.discount,
                    item.gst,
                    item.taxable || 0,
                    item.total || 0
                ]
            );
        }

        await client.query('COMMIT');
        return newInvoice;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getInvoices = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            `SELECT COUNT(*) FROM invoices 
             WHERE company_id = $1 AND (invoice_number ILIKE $2 OR customer_name ILIKE $2)`,
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            `SELECT * FROM invoices 
             WHERE company_id = $1 AND (invoice_number ILIKE $2 OR customer_name ILIKE $2) 
             ORDER BY created_at DESC 
             OFFSET $3 LIMIT $4`,
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
