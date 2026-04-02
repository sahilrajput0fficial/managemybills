import pool from "../../config/db.js";

/**
 * Records a stock transaction in the ledger and updates the item's total stock count.
 * @param {Object} client - DB client (for transactions)
 * @param {Object} data - Transaction data
 */
export const recordStockTransaction = async (client, data) => {
    const db = client || pool;
    const {
        company_id,
        item_id,
        godown_id,
        date,
        type, // 'SALE', 'PURCHASE', 'SALE_RETURN', 'PURCHASE_RETURN', 'ADJUSTMENT', 'TRANSFER', 'IN', 'OUT'
        qty,  // Movement quantity
        unit_cost,
        reference,
        linked_doc_id,
        remarks,
        created_by
    } = data;

    if (!company_id || !item_id || !type || qty === undefined || !date || !created_by) {
        throw new Error("Missing required fields for stock transaction");
    }

    // 1. Insert into stock_ledger
    const ledgerResult = await db.query(
        `INSERT INTO stock_ledger (
            company_id, item_id, godown_id, date, type, qty, unit_cost, reference, linked_doc_id, remarks, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
        [
            company_id, 
            item_id, 
            godown_id || null, 
            date, 
            type, 
            qty, 
            unit_cost || 0, 
            reference || null, 
            linked_doc_id || null, 
            remarks || null, 
            created_by
        ]
    );

    // 2. Update stock in items table
    // Qty is the delta. For Sales/Purchase Returns, it should be passed as positive/negative correctly by the caller.
    // Convention: 
    // + Qty: Purchase, Sale Return, Adjustment In, Transfer In
    // - Qty: Sale, Purchase Return, Adjustment Out, Transfer Out
    await db.query(
        'UPDATE items SET stock = stock + $1 WHERE id = $2',
        [qty, item_id]
    );

    return ledgerResult.rows[0];
};

/**
 * Fetches stock ledger records with filtering and pagination.
 */
export const getStockLedger = async (company_id, filters = {}) => {
    const { 
        page = 1, 
        limit = 10, 
        search = '', 
        item_id, 
        godown_id, 
        fromDate, 
        toDate,
        type
    } = filters;
    
    const offset = (page - 1) * limit;
    let queryParams = [company_id];
    let whereClauses = ["sl.company_id = $1"];

    if (item_id) {
        queryParams.push(item_id);
        whereClauses.push(`sl.item_id = $${queryParams.length}`);
    }
    if (godown_id) {
        queryParams.push(godown_id);
        whereClauses.push(`sl.godown_id = $${queryParams.length}`);
    }
    if (type) {
        queryParams.push(type);
        whereClauses.push(`sl.type = $${queryParams.length}`);
    }
    if (fromDate) {
        queryParams.push(fromDate);
        whereClauses.push(`sl.date >= $${queryParams.length}`);
    }
    if (toDate) {
        queryParams.push(toDate);
        whereClauses.push(`sl.date <= $${queryParams.length}`);
    }
    if (search) {
        queryParams.push(`%${search}%`);
        whereClauses.push(`(sl.reference ILIKE $${queryParams.length} OR sl.remarks ILIKE $${queryParams.length} OR i.name ILIKE $${queryParams.length})`);
    }

    const whereString = whereClauses.join(" AND ");

    // Get total count
    const countResult = await pool.query(
        `SELECT COUNT(*) FROM stock_ledger sl 
         JOIN items i ON sl.item_id = i.id 
         WHERE ${whereString}`,
        queryParams
    );
    const totalCount = parseInt(countResult.rows[0].count);

    // Get data
    const dataQuery = `
        SELECT 
            sl.*, 
            i.name as item_name, 
            i.sku, 
            u.short_name as unit_name,
            g.name as godown_name
        FROM stock_ledger sl
        JOIN items i ON sl.item_id = i.id
        LEFT JOIN units u ON i.unit_id = u.id
        LEFT JOIN godowns g ON sl.godown_id = g.id
        WHERE ${whereString}
        ORDER BY sl.date DESC, sl.created_at DESC
        LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;
    
    const result = await pool.query(dataQuery, [...queryParams, limit, offset]);

    return { 
        items: result.rows, 
        totalCount,
        page: parseInt(page),
        limit: parseInt(limit)
    };
};
