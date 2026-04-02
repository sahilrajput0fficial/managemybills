import pool from "../../config/db.js";

export const addPurchaseOrder = async (orderData) => {
    if (!orderData.company_id) {
        throw new Error("Company ID is required for addPurchaseOrder");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id, order_number, supplier_id, date, due_date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, terms, items, created_by
        } = orderData;

        const result = await client.query(
            `INSERT INTO purchase_orders (
                company_id, order_number, supplier_id, date, due_date, supplier_name, mobile, 
                gst_type, subtotal, tax_amount, grand_total, status, remark, terms, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) 
            RETURNING *`,
            [company_id, order_number, supplier_id || null, date || new Date(), due_date || null, supplier_name, mobile, gst_type, subtotal, tax_amount, grand_total, status || 'Draft', remark, terms, created_by || null]
        );

        const newOrder = result.rows[0];

        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO purchase_order_items (
                        order_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [newOrder.id, item.item_id || item.itemId, item.name, item.description, item.qty, item.unit, item.price, item.discount, item.gst, item.taxable_amount, item.total_amount]
                );
            }
        }

        await client.query('COMMIT');
        return newOrder;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getPurchaseOrders = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required for getPurchaseOrders");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM purchase_orders WHERE company_id = $1 AND (order_number ILIKE $2 OR supplier_name ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM purchase_orders WHERE company_id = $1 AND (order_number ILIKE $2 OR supplier_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
