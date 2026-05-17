import pool from "../../config/db.js";

/**
 * Fetch all items from the recycle bin for a specific company.
 */
export const getRecycleBinItems = async (companyId, page = 1, limit = 10, type = '') => {
    const offset = (page - 1) * limit;
    let query = `SELECT * FROM recycle_bin WHERE company_id = $1`;
    let values = [companyId];

    if (type) {
        query += ` AND entity_type = $2`;
        values.push(type);
    }

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await pool.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].count);

    query += ` ORDER BY deleted_at DESC OFFSET $${values.length + 1} LIMIT $${values.length + 2}`;
    values.push(offset, limit);

    /**
 * Get stats for the recycle bin (counts by entity type).
 */

    const query2 = `
        select entity_type,count(*) from public.recycle_bin
        where company_id = $1 
        group by entity_type`;

    

    const result = await pool.query(query, values);
    const result2 = await pool.query(query2, [companyId]);
    console.log(result2.rows);

    const stats = {};

    result2.rows.forEach(stat=>{
        stats[stat.entity_type] = stat.count;
    })
    return { items: result.rows, totalCount,stats };
};

/**
 * Restore an item from the recycle bin.
 */
export const restoreItem = async (companyId, snapshotId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Get snapshot
        const snapshotResult = await client.query(
            'SELECT * FROM recycle_bin WHERE id = $1 AND company_id = $2',
            [snapshotId, companyId]
        );

        if (snapshotResult.rows.length === 0) {
            throw new Error("Item not found in recycle bin");
        }

        const snapshot = snapshotResult.rows[0];
        const data = snapshot.original_data;

        console.log(data);

        // 2. Re-insert based on entity_type
        if (snapshot.entity_type === 'invoice') {
            // Restore Invoice Header
            await client.query(
                `INSERT INTO invoices (
                    id, company_id, invoice_number, date, due_date, customer_name, mobile, 
                    gst_type, payment_mode, amount_paid, subtotal, tax_amount, 
                    grand_total, tds_amount, balance_due, status, remark, terms, created_at , updated_at, created_by, customer_id, account_id,
                    cgst, sgst, igst, cess, place_of_supply,
                    total_discount, total_taxable, invoice_type
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,$31)`,
                [
                    data.id, data.company_id, data.invoice_number,data.date, data.due_date, data.customer_name, data.mobile,
                    data.gst_type, data.payment_mode, data.amount_paid, data.subtotal, data.tax_amount,
                    data.grand_total, data.tds_amount, data.balance_due, data.status, data.remark, data.terms, data.created_at , new Date(), data.created_by, data.customer_id,data.account_id,
                    data.cgst, data.sgst, data.igst, data.cess, data.place_of_supply,
                    data.total_discount, data.total_taxable, data.invoice_type
                ]
            );

            // Restore Invoice Items
            if (data.items && Array.isArray(data.items)) {
                for (const item of data.items) {
                    await client.query(
                        `INSERT INTO invoice_items (
                            id, invoice_id, item_id, name, description, qty, unit, 
                            price, discount, gst, taxable_amount, total_amount,
                            created_at , hsn ,
                            cgst, sgst, igst, cess,
                            discount_type, discount_value
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
                        [
                            item.id, item.invoice_id, item.item_id, item.name, item.description, item.qty, item.unit,
                            item.price, item.discount, item.gst, item.taxable_amount, item.total_amount,
                            item.created_at , item.hsn ,item.cgst, item.sgst, item.igst, item.cess,
                            item.discount_type, item.discount_value
                        ]
                    );
                }
            }
        } else if (snapshot.entity_type === 'item') {
            await client.query(
                `INSERT INTO items (
                    id, company_id, name, sku, barcode, category_id, brand_id, model, 
                    hsn, unit_id, type, sale_price, purchase_price, stock, 
                    min_stock, gst, cess, expiry, status, created_by, created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
                [
                    data.id, data.company_id, data.name, data.sku, data.barcode, data.category_id, data.brand_id, data.model,
                    data.hsn, data.unit_id, data.type, data.sale_price, data.purchase_price, data.stock,
                    data.min_stock, data.gst, data.cess, data.expiry, data.status, data.created_by, data.created_at
                ]
            );
        } else if (snapshot.entity_type === 'customer' || snapshot.entity_type === 'supplier') {
            await client.query(
                `INSERT INTO parties (
                    id, company_id, type, name, status, mobile, email, reg_type, gstin, pan,
                    place_of_supply, payment_terms, payment_mode, billing_address, shipping_address,
                    opening_balance, balance_type, credit_limit, bank_name, account_no, ifsc_code,
                    remarks, created_by, created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)`,
                [
                    data.id, data.company_id, data.type, data.name, data.status, data.mobile, data.email, data.reg_type, data.gstin, data.pan,
                    data.place_of_supply, data.payment_terms, data.payment_mode, data.billing_address, data.shipping_address,
                    data.opening_balance, data.balance_type, data.credit_limit, data.bank_name, data.account_no, data.ifsc_code,
                    data.remarks, data.created_by, data.created_at
                ]
            );
        }

        // 3. Remove from recycle bin
        await client.query('DELETE FROM recycle_bin WHERE id = $1', [snapshotId]);

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

/**
 * Permanently delete an item from the recycle bin.
 */
export const permanentDelete = async (companyId, snapshotId) => {
    const result = await pool.query(
        'DELETE FROM recycle_bin WHERE id = $1 AND company_id = $2 RETURNING *',
        [snapshotId, companyId]
    );
    return result.rows.length > 0;
};

/**
 * Automated purge of expired items (older than 30 days).
 */
export const autoPurgeItems = async () => {
    const result = await pool.query(
        'DELETE FROM recycle_bin WHERE expires_at < CURRENT_TIMESTAMP RETURNING *'
    );
    return result.rows.length;
};

/**
 * Bulk restore items from the recycle bin.
 */
export const bulkRestore = async (companyId, ids) => {
    const results = [];
    for (const id of ids) {
        try {
            await restoreItem(companyId, id);
            results.push({ id, status: 'success' });
        } catch (err) {
            results.push({ id, status: 'error', message: err.message });
        }
    }
    return results;
};

/**
 * Bulk permanently delete items from the recycle bin.
 */
export const bulkPurge = async (companyId, ids) => {
    const result = await pool.query(
        'DELETE FROM recycle_bin WHERE id = ANY($1) AND company_id = $2 RETURNING id',
        [ids, companyId]
    );
    return result.rows.map(r => r.id);
};



const autoPergeInterval = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export const purgeItemAtInterval = async () => {
    setInterval(async () => {
        console.log("Purging items...")
        try{
            const count = await autoPurgeItems();
            if(count > 0){
                console.log(`${count} items purged from recycle bin`)
            }
            else{
                console.log("No items to purge from recycle bin")
            }
        }catch(err){
            console.error('Error purging items:', err)
        }
        finally{
            console.log(`Recycle bin purge completed at ${new Date().toISOString()}`)
        }
        
    }, autoPergeInterval);
    
    
    // 24 hours in milliseconds
    await autoPurgeItems().catch(err => console.error('Error purging items:', err));
    
}