

import pool from "../../config/db.js";

export const addCategory = async (categoryData) => {
    try {
        const { company_id, name, type, status } = categoryData;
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
            'SELECT * FROM categories WHERE company_id = $1 AND name ILIKE $2 ORDER BY name ASC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );
        return { items: result.rows, totalCount };
    }
    catch (error) {
        console.error('Error getting categories:', error);
        throw error;
    }
}
