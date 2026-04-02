import pool from "../../config/db.js";

const getAllEntries = async (companyId, type) => {
  let query = "SELECT ie.*, c.name as category_name FROM income_expenses ie LEFT JOIN categories c ON ie.category_id = c.id WHERE ie.company_id = $1";
  const params = [companyId];
  
  if (type) {
    query += " AND ie.type = $2";
    params.push(type);
  }
  
  query += " ORDER BY ie.date DESC, ie.created_at DESC";
  const { rows } = await pool.query(query, params);
  return rows;
};

const getEntryById = async (id, companyId) => {
  const { rows } = await pool.query(
    "SELECT ie.*, c.name as category_name FROM income_expenses ie LEFT JOIN categories c ON ie.category_id = c.id WHERE ie.id = $1 AND ie.company_id = $2",
    [id, companyId]
  );
  return rows[0];
};

const createEntry = async (companyId, createdBy, entryData) => {
  const { 
    type, category_id, account_id, party_id, 
    amount, date, reference, description, linked_doc_id 
  } = entryData;
  
  const { rows } = await pool.query(
    `INSERT INTO income_expenses (
      company_id, type, category_id, account_id, party_id, 
      amount, date, reference, description, linked_doc_id, created_by
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
    [
      companyId, type, category_id, account_id, party_id, 
      amount, date, reference, description, linked_doc_id, createdBy
    ]
  );
  return rows[0];
};

const updateEntry = async (id, companyId, entryData) => {
  const { 
    type, category_id, account_id, party_id, 
    amount, date, reference, description, linked_doc_id 
  } = entryData;
  
  const { rows } = await pool.query(
    `UPDATE income_expenses SET 
      type = $1, category_id = $2, account_id = $3, party_id = $4, 
      amount = $5, date = $6, reference = $7, description = $8, linked_doc_id = $9
    WHERE id = $10 AND company_id = $11 RETURNING *`,
    [
      type, category_id, account_id, party_id, 
      amount, date, reference, description, linked_doc_id, id, companyId
    ]
  );
  return rows[0];
};

const deleteEntry = async (id, companyId) => {
  const { rowCount } = await pool.query(
    "DELETE FROM income_expenses WHERE id = $1 AND company_id = $2",
    [id, companyId]
  );
  return rowCount > 0;
};

export default {
  getAllEntries,
  getEntryById,
  createEntry,
  updateEntry,
  deleteEntry,
};
