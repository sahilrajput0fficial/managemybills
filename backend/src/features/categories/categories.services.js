import pool from "../../config/db.js";

const getAllCategories = async (companyId, type) => {
  let query = "SELECT * FROM categories WHERE company_id = $1";
  const params = [companyId];
  
  if (type) {
    query += " AND type = $2";
    params.push(type);
  }
  
  query += " ORDER BY name ASC";
  const { rows } = await pool.query(query, params);
  return rows;
};

const getCategoryById = async (id, companyId) => {
  const { rows } = await pool.query(
    "SELECT * FROM categories WHERE id = $1 AND company_id = $2",
    [id, companyId]
  );
  return rows[0];
};

const createCategory = async (companyId, categoryData) => {
  const { name, type, status } = categoryData;
  const { rows } = await pool.query(
    "INSERT INTO categories (company_id, name, type, status) VALUES ($1, $2, $3, $4) RETURNING *",
    [companyId, name, type, status || 'Active']
  );
  return rows[0];
};

const updateCategory = async (id, companyId, categoryData) => {
  const { name, type, status } = categoryData;
  const { rows } = await pool.query(
    "UPDATE categories SET name = $1, type = $2, status = $3 WHERE id = $4 AND company_id = $5 RETURNING *",
    [name, type, status, id, companyId]
  );
  return rows[0];
};

const deleteCategory = async (id, companyId) => {
  const { rowCount } = await pool.query(
    "DELETE FROM categories WHERE id = $1 AND company_id = $2",
    [id, companyId]
  );
  return rowCount > 0;
};

export default {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
