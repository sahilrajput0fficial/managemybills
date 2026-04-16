import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { updateAccountBalance } from "../accounts/accounts.services.js";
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
            totalGST,
            grandTotal,
            status,
            remark,
            terms,
            items,
            created_by,
            account_id,
            cgst,
            sgst,
            igst,
            cess,
            place_of_supply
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
                grand_total, tds_amount, balance_due, status, remark, terms, created_by, account_id,
                cgst, sgst, igst, cess, place_of_supply
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25) 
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
                mappedAccountId,
                cgst || 0,
                sgst || 0,
                igst || 0,
                cess || 0,
                place_of_supply || invoiceData.placeOfSupply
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
                        invoice_id, item_id, name, description, hsn, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount,
                        cgst, sgst, igst, cess
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
                    [
                        newInvoice.id,
                        item.item_id || item.itemId || null,
                        item.name,
                        item.description || '',
                        item.hsn || '',
                        item.qty,
                        item.unit,
                        item.price,
                        item.discount,
                        item.gst,
                        itemTaxable,
                        itemTotal,
                        item.cgst || 0,
                        item.sgst || 0,
                        item.igst || 0,
                        item.cess || 0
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
};

export const getInvoiceById = async (invoiceId) => {
    const result = await pool.query('SELECT * FROM invoices WHERE id = $1', [invoiceId]);
    if (result.rows.length === 0) return null;

    const invoice = result.rows[0];
    const itemsResult = await pool.query('SELECT * FROM invoice_items WHERE invoice_id = $1', [invoiceId]);
    invoice.items = itemsResult.rows;

    return invoice;
};

export const cancelInvoice = async (invoiceId, userId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Fetch current invoice data
        const invoice = await getInvoiceById(invoiceId);
        if (!invoice) throw new Error("Invoice not found");
        if (invoice.status === 'cancelled') throw new Error("Invoice is already cancelled");

        // 2. Update status
        await client.query('UPDATE invoices SET status = $1 WHERE id = $2', ['cancelled', invoiceId]);

        // 3. Reverse Stock
        for (const item of invoice.items) {
            if (item.item_id) {
                await recordStockTransaction(client, {
                    company_id: invoice.company_id,
                    item_id: item.item_id,
                    date: new Date().toISOString().split('T')[0],
                    type: 'SALE_CANCEL',
                    qty: item.qty, // Positive to restore stock (since Sale was negative)
                    reference: invoice.invoice_number,
                    linked_doc_id: invoice.id,
                    remarks: `Cancelled Invoice ${invoice.invoice_number}`,
                    created_by: userId
                });
            }
        }

        // 4. Reverse Ledger (Customer)
        await addLedgerEntry(client, {
            company_id: invoice.company_id,
            party_id: invoice.customer_id,
            date: new Date(),
            voucher_type: 'Invoice-Cancel',
            voucher_number: invoice.invoice_number,
            debit: 0,
            credit: invoice.grand_total, // Swapped from Debit to Credit
            remarks: `Invoice cancelled: ${invoice.invoice_number}`,
            created_by: userId
        });

        // 5. Reverse Payment if any
        if (invoice.amount_paid > 0) {
            await addLedgerEntry(client, {
                company_id: invoice.company_id,
                party_id: invoice.customer_id,
                date: new Date(),
                voucher_type: 'Payment-Cancel',
                voucher_number: invoice.invoice_number,
                debit: invoice.amount_paid, // Swapped from Credit to Debit
                credit: 0,
                remarks: `Payment reversed due to invoice cancellation: ${invoice.invoice_number}`,
                created_by: userId
            });

            if (invoice.account_id) {
                await updateAccountBalance(client, invoice.account_id, -invoice.amount_paid);
                
                await addLedgerAccountEntry(client, {
                    company_id: invoice.company_id,
                    cash_bank_account_id: invoice.account_id,
                    date: new Date(),
                    type: 'Withdrawal',
                    amount: invoice.amount_paid,
                    reference: `CANCEL-${invoice.invoice_number}`,
                    party_id: invoice.customer_id,
                    remarks: `Payment reversed due to invoice cancellation: ${invoice.invoice_number}`,
                    created_by: userId
                });
            }
        }

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const softDeleteInvoice = async (invoiceId, companyId, userId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Fetch full invoice data
        const invoice = await getInvoiceById(invoiceId);
        if (!invoice) throw new Error("Invoice not found");

        // 2. Insert into recycle_bin
        await client.query(
            `INSERT INTO recycle_bin (company_id, entity_type, entity_id, original_data, deleted_by) 
             VALUES ($1, $2, $3, $4, $5)`,
            [companyId, 'invoice', invoiceId, JSON.stringify(invoice), userId]
        );

        // 3. Reverse logic (same as cancel)
        // We only reverse if it's NOT already cancelled (to avoid double reversal)
        if (invoice.status !== 'cancelled') {
            // Reversal logic redundant but necessary to ensure financial consistency
            // ... (calling a helper function would be better, but implementing inline for clarity)
            
            // Stock Reversal
            for (const item of invoice.items) {
                if (item.item_id) {
                    await recordStockTransaction(client, {
                        company_id: invoice.company_id,
                        item_id: item.item_id,
                        date: new Date().toISOString().split('T')[0],
                        type: 'SALE_DELETE',
                        qty: item.qty,
                        reference: invoice.invoice_number,
                        linked_doc_id: invoice.id,
                        remarks: `Deleted Invoice ${invoice.invoice_number}`,
                        created_by: userId
                    });
                }
            }

            // Ledger Reversal
            await addLedgerEntry(client, {
                company_id: invoice.company_id,
                party_id: invoice.customer_id,
                date: new Date(),
                voucher_type: 'Invoice-Delete',
                voucher_number: invoice.invoice_number,
                debit: 0,
                credit: invoice.grand_total,
                remarks: `Invoice deleted: ${invoice.invoice_number}`,
                created_by: userId
            });

            // Payment Reversal
            if (invoice.amount_paid > 0) {
                await addLedgerEntry(client, {
                    company_id: invoice.company_id,
                    party_id: invoice.customer_id,
                    date: new Date(),
                    voucher_type: 'Payment-Delete',
                    voucher_number: invoice.invoice_number,
                    debit: invoice.amount_paid,
                    credit: 0,
                    remarks: `Payment reversed due to invoice deletion: ${invoice.invoice_number}`,
                    created_by: userId
                });

                if (invoice.account_id) {
                    await updateAccountBalance(client, invoice.account_id, -invoice.amount_paid);
                    await addLedgerAccountEntry(client, {
                        company_id: invoice.company_id,
                        cash_bank_account_id: invoice.account_id,
                        date: new Date(),
                        type: 'Withdrawal',
                        amount: invoice.amount_paid,
                        reference: `DEL-${invoice.invoice_number}`,
                        party_id: invoice.customer_id,
                        remarks: `Payment reversed due to invoice deletion: ${invoice.invoice_number}`,
                        created_by: userId
                    });
                }
            }
        }

        // 4. Hard Delete from primary tables
        await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [invoiceId]);
        await client.query('DELETE FROM invoices WHERE id = $1', [invoiceId]);

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const updateInvoice = async (invoiceId, invoiceData) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // To keep it simple and safe for stock/ledger, we'll:
        // 1. Fetch old invoice
        const oldInvoice = await getInvoiceById(invoiceId);
        if (!oldInvoice) throw new Error("Invoice not found");

        // 2. Reverse OLD stock and ledger
        if (oldInvoice.status !== 'cancelled') {
             // Stock Reversal
             for (const item of oldInvoice.items) {
                 if (item.item_id) {
                     await recordStockTransaction(client, {
                         company_id: oldInvoice.company_id,
                         item_id: item.item_id,
                         date: new Date().toISOString().split('T')[0],
                         type: 'ADJUSTMENT_IN',
                         qty: item.qty,
                         reference: `REV-${oldInvoice.invoice_number}`,
                         linked_doc_id: oldInvoice.id,
                         remarks: `Reversing for update: ${oldInvoice.invoice_number}`,
                         created_by: invoiceData.created_by
                     });
                 }
             }

             // Ledger Reversal
             await addLedgerEntry(client, {
                 company_id: oldInvoice.company_id,
                 party_id: oldInvoice.customer_id,
                 date: new Date(),
                 voucher_type: 'Adjust',
                 voucher_number: oldInvoice.invoice_number,
                 debit: 0,
                 credit: oldInvoice.grand_total,
                 remarks: `Reversing for update: ${oldInvoice.invoice_number}`,
                 created_by: invoiceData.created_by
             });

             // Payment Reversal
             if (oldInvoice.amount_paid > 0) {
                 await updateAccountBalance(client, oldInvoice.account_id, -oldInvoice.amount_paid);
                 // (Skipping full ledger reversal entries for internal update adjustment to avoid clutter)
             }
        }

        // 3. Update Invoice Header
        const {
            company_id, invoice_number, customer_id, date, due_date, customer_name, mobile, 
            gst_type, payment_mode, amount_paid, subtotal, tax_amount, 
            grand_total, tds_amount, balance_due, status, remark, terms, created_by, account_id, items,
            cgst, sgst, igst, cess, place_of_supply
        } = invoiceData;

        await client.query(
            `UPDATE invoices SET 
                customer_id = $1, date = $2, due_date = $3, customer_name = $4, mobile = $5, 
                gst_type = $6, payment_mode = $7, amount_paid = $8, subtotal = $9, tax_amount = $10, 
                grand_total = $11, tds_amount = $12, balance_due = $13, status = $14, remark = $15, 
                terms = $16, account_id = $17, 
                cgst = $18, sgst = $19, igst = $20, cess = $21, place_of_supply = $22
            WHERE id = $23`,
            [
                customer_id || oldInvoice.customer_id,
                date || oldInvoice.date,
                due_date || oldInvoice.due_date,
                customer_name || oldInvoice.customer_name,
                mobile || oldInvoice.mobile,
                gst_type || oldInvoice.gst_type,
                payment_mode || oldInvoice.payment_mode,
                amount_paid || 0,
                subtotal || 0,
                tax_amount || 0,
                grand_total || 0,
                tds_amount || 0,
                balance_due || 0,
                status || oldInvoice.status,
                remark,
                terms,
                account_id,
                cgst || 0,
                sgst || 0,
                igst || 0,
                cess || 0,
                place_of_supply || invoiceData.placeOfSupply || oldInvoice.place_of_supply,
                invoiceId
            ]
        );

        // 4. Update Items (Delete and Re-insert)
        await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [invoiceId]);
        
        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO invoice_items (
                        invoice_id, item_id, name, description, hsn, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount,
                        cgst, sgst, igst, cess
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
                    [
                        invoiceId,
                        item.item_id || item.itemId || null,
                        item.name,
                        item.description || '',
                        item.hsn || '',
                        item.qty,
                        item.unit,
                        item.price,
                        item.discount,
                        item.gst,
                        item.taxable_amount || 0,
                        item.total_amount || 0,
                        item.cgst || 0,
                        item.sgst || 0,
                        item.igst || 0,
                        item.cess || 0
                    ]
                );

                // 5. Add NEW stock and ledger
                if ((item.item_id || item.itemId) && status !== 'cancelled') {
                    await recordStockTransaction(client, {
                        company_id,
                        item_id: item.item_id || item.itemId,
                        date: date || new Date().toISOString().split('T')[0],
                        type: 'SALE',
                        qty: -item.qty,
                        reference: invoice_number || oldInvoice.invoice_number,
                        linked_doc_id: invoiceId,
                        remarks: `Updated via Invoice ${invoice_number || oldInvoice.invoice_number}`,
                        created_by
                    });
                }
            }
        }

        if (status !== 'cancelled') {
            // New Ledger Entry
            await addLedgerEntry(client, {
                company_id,
                party_id: customer_id || oldInvoice.customer_id,
                date: date || new Date(),
                voucher_type: 'Invoice',
                voucher_number: invoice_number || oldInvoice.invoice_number,
                debit: grand_total,
                credit: 0,
                remarks: `Invoice updated: ${invoice_number || oldInvoice.invoice_number}`,
                created_by
            });

            // New Payment logic
            if (amount_paid > 0 && account_id) {
                await updateAccountBalance(client, account_id, amount_paid);
            }
        }

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const updateInvoiceNumber = async (invoiceId, invoice_number) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Update Invoice Number
        await client.query(
            `UPDATE invoices SET invoice_number = $1 WHERE id = $2`,
            [invoice_number, invoiceId]
        );

        await client.query('COMMIT');
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const bulkAddInvoices = async (invoices, companyId, userId) => {
    const results = {
        success: [],
        errors: []
    };

    for (const invoice of invoices) {
        const client = await pool.connect();
        try {
            // 1. Check if invoice_number exists for this company
            const checkResult = await client.query(
                'SELECT id FROM invoices WHERE company_id = $1 AND invoice_number = $2',
                [companyId, invoice.invoice_number]
            );

            let res;
            const invoiceData = {
                ...invoice,
                company_id: companyId,
                created_by: userId
            };

            if (checkResult.rows.length > 0) {
                // 2. EXIST: Overwrite (Update)
                const existingId = checkResult.rows[0].id;
                await updateInvoice(existingId, invoiceData);
                res = { id: existingId, invoice_number: invoice.invoice_number, action: 'updated' };
            } else {
                // 3. NEW: Add
                const newInvoice = await addInvoice(invoiceData);
                res = { id: newInvoice.id, invoice_number: invoice.invoice_number, action: 'created' };
            }
            results.success.push(res);
        } catch (err) {
            results.errors.push({
                invoice_number: invoice.invoice_number,
                message: err.message || 'Error processing invoice'
            });
        } finally {
            client.release();
        }
    }

    return results;
};

export const bulkCancelInvoices = async (ids, userId) => {
    const results = { success: [], errors: [] };
    for (const id of ids) {
        try {
            await cancelInvoice(id, userId);
            results.success.push(id);
        } catch (err) {
            results.errors.push({ id, message: err.message });
        }
    }
    return results;
};

export const bulkSoftDeleteInvoices = async (ids, companyId, userId) => {
    const results = { success: [], errors: [] };
    for (const id of ids) {
        try {
            await softDeleteInvoice(id, companyId, userId);
            results.success.push(id);
        } catch (err) {
            results.errors.push({ id, message: err.message });
        }
    }
    return results;
};
