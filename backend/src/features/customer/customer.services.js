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


export const getCompanyById = async (id) => {
    const query = `SELECT * FROM companies where id = $1::uuid`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
}


export const getPartyById = async (id) => {
    const query = `SELECT * FROM parties WHERE id = $1::uuid`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

export const updateCompany = async (id, data) => {
    const { name, gstin, address, logoUrl, type, currency, financialYearStart } = data;
    await updateCustomerValidator(data);
    const query = `UPDATE customers SET name = $1, gstin = $2, address = $3, logo_url = $4, type = $5, currency = $6, financial_year_start = $7 WHERE id = $8 RETURNING *`;
    const result = await pool.query(query, [name, gstin, address, logoUrl, type, currency, financialYearStart, id]);
    return result.rows[0];
}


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

