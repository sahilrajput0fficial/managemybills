

import pool from "../../config/db.js";

export const addCategory = async (categoryData) => {
    try {
        const { company_id, name, status } = categoryData;
        const type = "Inventory";
        const result = await pool.query(
            'INSERT INTO categories (company_id, name, type, status) VALUES ($1, $2, $3, $4) RETURNING *',
            [company_id, name, type, status || 'Active']
        );
        return result.rows[0];
    }
    catch (error) {
        console.error('Error adding category:', error);
        throw error;
    }


}

export const getCategories = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM categories WHERE company_id = $1 AND name ILIKE $2',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            `SELECT c.*, 
                (SELECT COUNT(*) FROM items i WHERE i.category_id = c.id) as total_items
             FROM categories c 
             WHERE c.company_id = $1 AND c.name ILIKE $2 
             ORDER BY c.name ASC 
             OFFSET $3 LIMIT $4`,
            [company_id, searchQuery, offset, limit]
        );
        return { items: result.rows, totalCount };
    }
    catch (error) {
        console.error('Error getting categories:', error);
        throw error;
    }
}


export const addBrand = async (brandData) => {
    try {
        const { company_id, name, status } = brandData;
        const result = await pool.query(
            'INSERT INTO brands (company_id, name, status) VALUES ($1, $2, $3) RETURNING *',
            [company_id, name, status || 'Active']
        );
        return result.rows[0];
    }
    catch (error) {
        console.error('Error adding brand:', error);
        throw error;
    }


}

export const getBrands = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM brands WHERE company_id = $1 AND name ILIKE $2',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            `SELECT b.*, 
                (SELECT COUNT(*) FROM items i WHERE i.brand_id = b.id) as item_count
             FROM brands b 
             WHERE b.company_id = $1 AND b.name ILIKE $2 
             ORDER BY item_count DESC 
             OFFSET $3 LIMIT $4`,
            [company_id, searchQuery, offset, limit]
        );
        
        // Map item_count to total_items for frontend compatibility
        const items = result.rows.map(row => ({
            ...row,
            total_items: row.item_count
        }));

        return { items, totalCount };
    }
    catch (error) {
        console.error('Error getting brands:', error);
        throw error;
    }
}

export const addUnit = async (unitData) => {
    try {
        const { company_id, name, short_name } = unitData;
        const result = await pool.query(
            'INSERT INTO units (company_id, name, short_name) VALUES ($1, $2, $3) RETURNING *',
            [company_id, name, short_name]
        );
        return result.rows[0];
    }
    catch (error) {
        console.error('Error adding unit:', error);
        throw error;
    }
}

export const getUnits = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM units WHERE company_id = $1 AND name ILIKE $2',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM units WHERE company_id = $1 AND name ILIKE $2 ORDER BY name ASC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );
        return { items: result.rows, totalCount };
    }
    catch (error) {
        console.error('Error getting units:', error);
        throw error;
    }
}

export const addModel = async (modelData) => {
    try {
        const { company_id, name, status } = modelData;
        const result = await pool.query(
            'INSERT INTO models (company_id, name, status) VALUES ($1, $2, $3) RETURNING *',
            [company_id, name, status || 'Active']
        );
        return result.rows[0];
    }
    catch (error) {
        console.error('Error adding model:', error);
        throw error;
    }
}

export const getModels = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM models WHERE company_id = $1 AND name ILIKE $2',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM models WHERE company_id = $1 AND name ILIKE $2 ORDER BY name ASC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );
        return { items: result.rows, totalCount };
    }
    catch (error) {
        console.error('Error getting models:', error);
        throw error;
    }
}

export const addItem = async (itemData) => {
    try {
        const {
            company_id, name, sku, barcode, category_id, brand_id, model,
            hsn, unit_id, type, sale_price, purchase_price, stock,
            min_stock, gst, cess, expiry, status, created_by
        } = itemData;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const result = await client.query(
                `INSERT INTO items (
                    company_id, name, sku, barcode, category_id, brand_id, model, 
                    hsn, unit_id, type, sale_price, purchase_price, stock, 
                    min_stock, gst, cess, expiry, status, created_by
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) 
                RETURNING *`,
                [
                    company_id, name, sku, barcode, category_id, brand_id, model,
                    hsn, unit_id, type, sale_price, purchase_price, stock || 0,
                    min_stock, gst, cess || 0, expiry, status || 'Active', created_by
                ]
            );
            const insertedItem = result.rows[0];

            // Record Initial Stock Transaction if stock > 0
            if (parseFloat(stock) > 0) {
                const { recordStockTransaction } = await import("../inventory/inventory.services.js");
                await recordStockTransaction(client, {
                    company_id,
                    item_id: insertedItem.id,
                    date: new Date().toISOString().split('T')[0],
                    type: 'INITIAL',
                    qty: parseFloat(stock),
                    unit_cost: purchase_price || 0,
                    reference: 'Initial Stock',
                    remarks: 'Opening stock at item creation',
                    created_by
                });
            }

            await client.query('COMMIT');

            // Fetch the joined data for the newly created item
            const joinedResult = await client.query(
                `SELECT i.*, c.name as category_name, u.name as unit_name, u.short_name as unit_short_name, b.name as brand_name 
                 FROM items i
                 LEFT JOIN categories c ON i.category_id = c.id
                 LEFT JOIN units u ON i.unit_id = u.id
                 LEFT JOIN brands b ON i.brand_id = b.id
                 WHERE i.id = $1`,
                [insertedItem.id]
            );

            return joinedResult.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error adding item:', error);
        throw error;
    }
}

export const getItems = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM items WHERE company_id = $1 AND (name ILIKE $2 OR sku ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            `SELECT i.*, c.name as category_name, u.name as unit_name, u.short_name as unit_short_name, b.name as brand_name 
             FROM items i
             LEFT JOIN categories c ON i.category_id = c.id
             LEFT JOIN units u ON i.unit_id = u.id
             LEFT JOIN brands b ON i.brand_id = b.id
             WHERE i.company_id = $1 AND (i.name ILIKE $2 OR i.sku ILIKE $2)
             ORDER BY i.created_at DESC 
             OFFSET $3 LIMIT $4`,
            [company_id, searchQuery, offset, limit]
        );
        return { items: result.rows, totalCount };
    } catch (error) {
        console.error('Error getting items:', error);
        throw error;
    }
}
export const updateStock = async (client, itemId, qty) => {
    // client is expected to be a pool client if part of a transaction
    const db = client || pool;
    const result = await db.query(
        'UPDATE items SET stock = stock + $1 WHERE id = $2 RETURNING *',
        [qty, itemId]
    );
    return result.rows[0];
};

export const softDeleteItem = async (itemId, companyId, userId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Fetch item data
        const result = await client.query('SELECT * FROM items WHERE id = $1 AND company_id = $2', [itemId, companyId]);
        if (result.rows.length === 0) throw new Error("Item not found");
        const item = result.rows[0];

        // 2. Insert into recycle_bin
        await client.query(
            `INSERT INTO recycle_bin (company_id, entity_type, entity_id, original_data, deleted_by) 
             VALUES ($1, $2, $3, $4, $5)`,
            [companyId, 'item', itemId, JSON.stringify(item), userId]
        );

        // 3. Hard delete from items table
        await client.query('DELETE FROM items WHERE id = $1', [itemId]);

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};
