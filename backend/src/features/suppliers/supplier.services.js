

import pool from "../../config/db.js";

export const createSupplier = async (data) => {
    const {
        company_id, type, name, status, mobile, email, gstType, gstin, pan,
        placeOfSupply, paymentTerms, paymentMode, billingAddress, shippingAddress,
        openingBalance, balanceType, creditLimit, bankName, accountNo, ifscCode,
        remarks, user
    } = data;




    const query = `
        INSERT INTO parties (
            company_id, type, name, status, mobile, email, reg_type, gstin, pan,
            place_of_supply, payment_terms, payment_mode, billing_address, shipping_address,
            opening_balance, balance_type, credit_limit, bank_name, account_no, ifsc_code,
            remarks, created_by
        ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9,
            $10, $11, $12, $13, $14,
            $15, $16, $17, $18, $19, $20,
            $21, $22
        ) RETURNING *
    `;



    const values = [
        company_id || null,
        type || 'Supplier',
        name,
        status || 'Active',
        mobile || null,
        email || null,
        gstType || 'Unregistered',
        gstin || null,
        pan || null,
        placeOfSupply || null,
        paymentTerms || null,
        paymentMode || null,
        billingAddress || null,
        shippingAddress || null,
        openingBalance ? parseFloat(openingBalance) : 0,
        balanceType || 'Dr',
        creditLimit ? parseFloat(creditLimit) : null,
        bankName || null,
        accountNo || null,
        ifscCode || null,
        remarks || null,
        user
    ];
    console.log(values);
    const result = await pool.query(query, values);
    return result.rows[0];
};

export const getSuppliers = async (user_fk, limit, offset, company_id) => {

    const query = `SELECT * FROM parties where created_by = $1::uuid AND type = 'Supplier' AND company_id = $2::uuid LIMIT $3::int OFFSET $4::int`;
    const countQuery = `SELECT count(*) FROM parties where created_by = $1::uuid AND type = 'Supplier' AND company_id = $2::uuid`;

    const [result, countResult] = await Promise.all([
        pool.query(query, [user_fk, company_id, limit, offset]),
        pool.query(countQuery, [user_fk, company_id])
    ]);

    return {
        data: result.rows,
        totalCount: parseInt(countResult.rows[0].count, 10)
    };
}