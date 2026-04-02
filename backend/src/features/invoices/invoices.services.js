import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { updateAccountBalance, updateAccountBalance as updateAccBal } from "../accounts/accounts.services.js";
import { EntryPayment } from "../payments/payment.services.js";
import { addLedgerAccountEntry } from "../ledger/ledger_account.services.js";
import { recordStockTransaction } from "../inventory/inventory.services.js";


export const addInvoice = async (invoiceData) => {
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

                // Update Stock and Record Ledger (SALE reduces stock)
                if (item.item_id || item.itemId) {
                    await recordStockTransaction(client, {
                        company_id,
                        item_id: item.item_id || item.itemId,
                        godown_id: invoiceData.godown_id || null,
                        date: date || new Date().toISOString().split('T')[0],
                        type: 'SALE',
                        qty: -item.qty, // Negative for Sale
                        unit_cost: item.purchase_price || 0, // Fallback to 0 if not provided
                        reference: mappedInvoiceNumber,
                        linked_doc_id: newInvoice.id,
                        remarks: `Sold via Invoice ${mappedInvoiceNumber}`,
                        created_by
                    });
                }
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
            const paymentLedgerEntry = await addLedgerEntry(client, {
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

            // Record in payments table
            await EntryPayment(client, {
                companyId: company_id,
                accountId: mappedAccountId,
                partyId: mappedCustomerId,
                ledgerTxnId: paymentLedgerEntry.id,
                invoiceId: newInvoice.id,
                date: date || new Date(),
                amount: mappedAmountPaid,
                paymentMethod: mappedPaymentMode,
                referenceNumber: `PAY-${mappedInvoiceNumber}`,
                notes: `Payment for invoice ${mappedInvoiceNumber}`,
                createdBy: created_by
            });

            // Update Account Balance if account_id is provided
            if (mappedAccountId) {
                await updateAccountBalance(client, mappedAccountId, mappedAmountPaid);

                // Register in ledger_transactions_account (Account Ledger)
                await addLedgerAccountEntry(client, {
                    company_id: company_id,
                    cash_bank_account_id: mappedAccountId,
                    date: date || new Date(),
                    type: mappedAmountPaid >= 0 ? 'Deposit' : 'Withdrawal',
                    amount: Math.abs(mappedAmountPaid),
                    reference: `PAY-${mappedInvoiceNumber}`,
                    party_id: mappedCustomerId,
                    remarks: `Payment received against invoice: ${mappedInvoiceNumber}`,
                    created_by: created_by
                });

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

export const updateInvoiceBalance = async (client, invoiceId, amount) => {
    const db = client || pool;
    await db.query(`
        UPDATE invoices 
        SET 
            amount_paid = amount_paid + $1,
            balance_due = balance_due - $1
        WHERE id = $2
    `, [amount, invoiceId]);
};

export const getInvoices = async (company_id, page = 1, limit = 10, search = '', partyId = '') => {
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        let query = `SELECT COUNT(*) FROM invoices WHERE company_id = $1 AND (invoice_number ILIKE $2 OR customer_name ILIKE $2)`;
        let values = [company_id, searchQuery];

        if (partyId) {
            query += ` AND customer_id = $3`;
            values.push(partyId);
        }

        const countResult = await pool.query(query, values);
        const totalCount = parseInt(countResult.rows[0].count);

        let dataQuery = `SELECT * FROM invoices WHERE company_id = $1 AND (invoice_number ILIKE $2 OR customer_name ILIKE $2)`;
        let dataValues = [company_id, searchQuery];

        if (partyId) {
            dataQuery += ` AND customer_id = $3`;
            dataValues.push(partyId);
        }

        dataQuery += ` ORDER BY created_at DESC OFFSET $${dataValues.length + 1} LIMIT $${dataValues.length + 2}`;
        dataValues.push(offset, limit);

        const result = await pool.query(dataQuery, dataValues);

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};
