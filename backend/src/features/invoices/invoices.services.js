import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { updateAccountBalance } from "../accounts/accounts.services.js";

export const addInvoice = async (invoiceData) => {
    console.log(invoiceData);
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id,
            invoiceNumber,
            customer_id,
            date,
            dueDate,
            customerName,
            mobile,
            gstType,
            paymentMode,
            amountPaid,
            subtotal,
            totalTaxable,
            totalGST,
            grandTotal,
            status,
            remark,
            terms,
            items,
            created_by,
            account_id
        } = invoiceData;




        // MAP variables to ensure they are defined for the SQL query
        const mappedInvoiceNumber = invoiceData.invoice_number || invoiceNumber;
        const mappedCustomerName = customerName || invoiceData.customer_name || invoiceData.customer;
        const mappedCustomerId = customer_id || invoiceData.customer_id || null;
        const mappedGstType = gstType || invoiceData.gst_type || 'EXC';
        const mappedPaymentMode = paymentMode || invoiceData.payment_mode || 'Cash';
        const mappedAmountPaid = amountPaid || invoiceData.amount_paid || 0;
        const mappedTaxAmount = totalGST || invoiceData.tax_amount || 0;
        const mappedGrandTotal = grandTotal || invoiceData.grand_total || invoiceData.amount || 0;
        const mappedBalanceDue = invoiceData.balanceDue !== undefined ? invoiceData.balanceDue : (mappedGrandTotal - mappedAmountPaid);
        const mappedAccountId = account_id || invoiceData.account_id || null;

        // Insert Invoice Header
        const invoiceResult = await client.query(
            `INSERT INTO invoices (
                company_id, invoice_number, customer_id, date, due_date, customer_name, mobile, 
                gst_type, payment_mode, amount_paid, subtotal, tax_amount, 
                grand_total, tds_amount, balance_due, status, remark, terms, created_by, account_id
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) 
            RETURNING *`,
            [
                company_id,
                mappedInvoiceNumber,
                mappedCustomerId,
                date || new Date().toISOString().split('T')[0],
                dueDate || invoiceData.due_date,
                mappedCustomerName,
                mobile,
                mappedGstType,
                mappedPaymentMode,
                mappedAmountPaid,
                subtotal || invoiceData.subtotal || 0,
                mappedTaxAmount,
                mappedGrandTotal,
                invoiceData.tdsAmt || 0,
                mappedBalanceDue,
                status || 'confirmed',
                remark || invoiceData.remark,
                terms || invoiceData.terms,
                created_by,
                mappedAccountId
            ]
        );

        const newInvoice = invoiceResult.rows[0];

        // Insert Invoice Items
        if (items && Array.isArray(items)) {
            for (const item of items) {
                const itemTaxable = item.taxable || item.taxable_amount || 0;
                const itemTotal = item.total || item.total_amount || 0;

                await client.query(
                    `INSERT INTO invoice_items (
                        invoice_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [
                        newInvoice.id,
                        item.item_id || item.itemId || null,
                        item.name,
                        item.description || '',
                        item.qty,
                        item.unit,
                        item.price,
                        item.discount,
                        item.gst,
                        itemTaxable,
                        itemTotal
                    ]
                );
            }
        }

        // Insert Ledger Entry
        await addLedgerEntry(client, {
            company_id,
            party_id: mappedCustomerId,
            date: date || new Date(),
            voucher_type: 'Invoice',
            voucher_number: mappedInvoiceNumber,
            debit: mappedGrandTotal,
            credit: 0,
            remarks: `Invoice created: ${mappedInvoiceNumber}`,
            created_by
        });

        if (amountPaid) {
            //payment entry in ledger transactions
            await addLedgerEntry(client, {
                company_id,
                party_id: mappedCustomerId,
                date: date || new Date(),
                voucher_type: 'Payment',
                voucher_number: mappedInvoiceNumber,
                debit: 0,
                credit: mappedAmountPaid,
                remarks: `Payment received against invoice: ${mappedInvoiceNumber}`,
                created_by
            });

            // Update Account Balance if account_id is provided
            if (mappedAccountId) {
                await updateAccountBalance(client, mappedAccountId, mappedAmountPaid);
            }
        }

        await client.query('COMMIT');
        return newInvoice;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getInvoices = async (company_id, page = 1, limit = 10, search = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        const countResult = await pool.query(
            `SELECT COUNT(*) FROM invoices 
             WHERE company_id = $1 AND (invoice_number ILIKE $2 OR customer_name ILIKE $2)`,
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            `SELECT * FROM invoices 
             WHERE company_id = $1 AND (invoice_number ILIKE $2 OR customer_name ILIKE $2) 
             ORDER BY created_at DESC 
             OFFSET $3 LIMIT $4`,
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
