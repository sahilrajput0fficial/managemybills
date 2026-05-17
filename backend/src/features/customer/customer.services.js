import pool from "../../config/db.js";
//import { createCustomerValidator, updateCustomerValidator } from "./customer.validators.js";
export const createCustomer = async (data) => {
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
        type || 'Customer',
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

export const getCustomers = async (user_fk, limit, offset, company_id, search = '') => {
    let query = `SELECT * FROM parties where type = 'Customer' AND company_id = $1::uuid`;
    let countQuery = `SELECT count(*) FROM parties where type = 'Customer' AND company_id = $1::uuid`;
    const queryParams = [company_id];

    if (search) {
        query += ` AND (name ILIKE $2 OR mobile ILIKE $2)`;
        countQuery += ` AND (name ILIKE $2 OR mobile ILIKE $2)`;
        queryParams.push(`%${search}%`);
    }

    const limitOffsetIndex = queryParams.length;
    query += ` LIMIT $${limitOffsetIndex + 1}::int OFFSET $${limitOffsetIndex + 2}::int`;

    const [result, countResult] = await Promise.all([
        pool.query(query, [...queryParams, limit, offset]),
        pool.query(countQuery, queryParams)
    ]);

    return {
        data: result.rows,
        totalCount: parseInt(countResult.rows[0].count, 10)
    };
}



export const getPartyById = async (id) => {
    const query = `SELECT * FROM parties WHERE id = $1::uuid`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};


export const updateCustomer = async (id, data) => {
    const {
        type, name, status, mobile, email, gstType, gstin, pan,
        placeOfSupply, paymentTerms, paymentMode, billingAddress, shippingAddress,
        openingBalance, balanceType, creditLimit, bankName, accountNo, ifscCode,
        remarks, updated_by, company_id
    } = data;

    const query = `
        UPDATE parties SET 
            type = $1, name = $2, status = $3, mobile = $4, email = $5, reg_type = $6, gstin = $7, pan = $8,
            place_of_supply = $9, payment_terms = $10, payment_mode = $11, billing_address = $12, shipping_address = $13,
            opening_balance = $14, balance_type = $15, credit_limit = $16, bank_name = $17, account_no = $18, ifsc_code = $19,
            remarks = $20, updated_by = $21, updated_at = CURRENT_TIMESTAMP
        WHERE id = $22 AND company_id = $23 RETURNING *
    `;

    const values = [
        type || 'Customer',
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
        updated_by,
        id,
        company_id
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

export const softDeleteParty = async (partyId, companyId, userId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Fetch party data
        const result = await client.query('SELECT * FROM parties WHERE id = $1 AND company_id = $2', [partyId, companyId]);
        if (result.rows.length === 0) throw new Error("Party not found");
        const party = result.rows[0];

        // 2. Insert into recycle_bin
        await client.query(
            `INSERT INTO recycle_bin (company_id, entity_type, entity_id, original_data, deleted_by) 
             VALUES ($1, $2, $3, $4, $5)`,
            [companyId, party.type.toLowerCase(), partyId, JSON.stringify(party), userId]
        );

        // 3. Hard delete from parties table
        await client.query('DELETE FROM parties WHERE id = $1', [partyId]);

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

/**? 
 * accountNo
: 
"61045100002470"
balanceType
: 
"Cr"
bankName
: 
"SBI Bank"
billingAddress
: 
"B-1832 ShASTRI NAGAR DELHI"
creditLimit
: 
"150000"
email
: 
"rajpootsahil51@gmail.com"
gstType
: 
"Registered"
gstin
: 
"22AAAAA0000A1Z5"
ifscCode
: 
"SBIN0011545"
mobile
: 
"9136457486"
name
: 
"Sahil Rajput``"
openingBalance
: 
"0"
pan
: 
"BCPPR1814R"
paymentMode
: 
"Bank Transfer"
paymentTerms
: 
"30 Days"
placeOfSupply
: 
"Delhi"
remarks
: 
"Test 1 for party "
sameAsBilling
: 
true
shippingAddress
: 
"B-1832 ShASTRI NAGAR DELHI"
status
: 
"Inactive"
type
: 
"Customer"


Name	Format	Type	Description
id	
uuid

string	
company_id	
uuid

string	
type	
public.party_type_enum

string	
name	
character varying

string	
status	
public.party_status_enum

string	
mobile	
character varying

string	
email	
character varying

string	
reg_type	
public.reg_type_enum

string	
gstin	
character

string	
pan	
character

string	
place_of_supply	
character varying

string	
payment_terms	
character varying

string	
payment_mode	
public.payment_mode_enum

string	
billing_address	
text

string	
shipping_address	
text

string	
opening_balance	
numeric

number	
opening_balance_date	
date

string	
balance_type	
public.balance_type_enum

string	
credit_limit	
numeric

number	
bank_name	
character varying

string	
account_no	
character varying

string	
ifsc_code	
character

string	
remarks	
text

string	
created_at	
timestamp without time zone

string	
updated_at	
timestamp without time zone

string	
created_by	
uuid

string	
updated_by	
uuid

string	
*/

