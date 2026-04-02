import pool from "../../config/db.js";

export const addSalesEstimate = async (estimateData) => {
    if (!estimateData.company_id) {
        throw new Error("Company ID is required for addSalesEstimate");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id, estimate_number, customer_id, date, expiry_date,
            customer_name, mobile, gst_type, subtotal, tax_amount, grand_total,
            status, remark, terms, items, created_by
        } = estimateData;

        // Insert Estimate Header
        const result = await client.query(
            `INSERT INTO sales_estimates (
                company_id, estimate_number, customer_id, date, expiry_date,
                customer_name, mobile, gst_type, subtotal, tax_amount, grand_total,
                status, remark, terms, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) 
            RETURNING *`,
            [
                company_id, estimate_number, customer_id || null, 
                date || new Date().toISOString().split('T')[0],
                expiry_date || null, customer_name, mobile, gst_type || 'EXC',
                subtotal || 0, tax_amount || 0, grand_total || 0,
                status || 'draft', remark, terms, created_by || null
            ]
        );

        const newEstimate = result.rows[0];

        // Insert Estimate Items
        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO sales_estimate_items (
                        estimate_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [
                        newEstimate.id,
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
            }
        }

        await client.query('COMMIT');
        return newEstimate;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getSalesEstimates = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required for getSalesEstimates");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;
        
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM sales_estimates WHERE company_id = $1 AND (estimate_number ILIKE $2 OR customer_name ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM sales_estimates WHERE company_id = $1 AND (estimate_number ILIKE $2 OR customer_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
