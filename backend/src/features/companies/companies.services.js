import pool from "../../config/db.js";
import { createCompanyValidator } from "./companies.validators.js";
import { updateCompanyValidator } from "./companies.validators.js";
export const createCompany = async (data) => {
    const { name, gstin, address, logoUrl, type, currency, financialYearStart, user } = data;
    console.log(type);
    await createCompanyValidator(data);
    const query = `INSERT INTO companies (name, gstin, address, logo_url, type, currency, financial_year_start, user_fk) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`;
    const result = await pool.query(query, [name, gstin, address, logoUrl, type, currency, financialYearStart, user]);
    return result.rows[0];
}



export const getCompanies = async (user_fk) => {
    console.log(user_fk);


    const query = `SELECT * FROM companies where user_fk = $1::uuid`;
    const result = await pool.query(query, [user_fk]);
    return result.rows;
}


export const getCompanyById = async (id) => {
    const query = `SELECT * FROM companies where id = $1::uuid`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
}


export const updateCompany = async (id, data) => {
    const { name, gstin, address, logoUrl, type, currency, financialYearStart } = data;
    await updateCompanyValidator(data);
    const query = `UPDATE companies SET name = $1, gstin = $2, address = $3, logo_url = $4, type = $5, currency = $6, financial_year_start = $7 WHERE id = $8 RETURNING *`;
    const result = await pool.query(query, [name, gstin, address, logoUrl, type, currency, financialYearStart, id]);
    return result.rows[0];
}