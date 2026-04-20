import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { updateAccountBalance } from "../accounts/accounts.services.js";
import { EntryPayment } from "../payments/payment.services.js";
import { addLedgerAccountEntry } from "../ledger/ledger_account.services.js";
import { recordStockTransaction } from "../inventory/inventory.services.js";

/**
 * Normalize Invoice Header to handle both frontend camelCase and backend snake_case.
 */
const normalizeInvoiceHeader = (data) => {
    return {
        company_id: data.company_id,
        invoice_number: data.invoiceNumber || data.invoice_number,
        customer_id: data.customerId || data.customer_id || null,
        date: data.date || new Date().toISOString().split('T')[0],
        due_date: data.dueDate || data.due_date,
        customer_name: data.customerName || data.customer_name || data.customer,
        mobile: data.mobile,
        gst_type: data.gstType || data.gst_type || 'EXC',
        payment_mode: data.paymentMode || data.payment_mode || 'Cash',
        amount_paid: parseFloat(data.amountPaid || data.amount_paid || 0),
        subtotal: parseFloat(data.subtotal || data.subtotal_amount || 0),
        tax_amount: parseFloat(data.taxAmount || data.tax_amount || data.totalGST || 0),
        grand_total: parseFloat(data.grandTotal || data.grand_total || data.amount || 0),
        tds_amount: parseFloat(data.tdsAmount || data.tds_amount || data.tdsAmt || 0),
        balance_due: parseFloat(data.balanceDue !== undefined ? data.balanceDue : (data.balance_due !== undefined ? data.balance_due : 0)),
        status: data.status || 'confirmed',
        remark: data.remark,
        terms: data.terms,
        created_by: data.created_by,
        account_id: data.accountId || data.account_id || null,
        cgst: parseFloat(data.cgst || 0),
        sgst: parseFloat(data.sgst || 0),
        igst: parseFloat(data.igst || 0),
        cess: parseFloat(data.cess || 0),
        place_of_supply: data.placeOfSupply || data.place_of_supply,
        total_discount: parseFloat(data.totalDiscount || data.total_discount || 0),
        total_taxable: parseFloat(data.totalTaxable || data.total_taxable || 0),
        invoice_type: data.invoiceType || data.invoice_type || 'Sales',
        items: data.items || []
    };
};

/**
 * Normalize Invoice Item to handle both camelCase and snake_case.
 */
const normalizeInvoiceItem = (item) => {
    return {
        item_id: item.itemId || item.item_id || null,
        name: item.name,
        description: item.description || '',
        hsn: item.hsn || '',
        qty: parseFloat(item.qty || 0),
        unit: item.unit,
        price: parseFloat(item.price || 0),
        discount: parseFloat(item.discount || 0),
        discount_type: item.discountType || item.discount_type || 'percentage',
        discount_value: parseFloat(item.discount || item.discount_value ||item.discountValue ||   0),
        gst: parseFloat(item.gst || item.taxRate || 0),
        taxable_amount: parseFloat(item.taxableAmount || item.taxable_amount || 0),
        total_amount: parseFloat(item.totalAmount || item.total_amount || 0),
        cgst: parseFloat(item.cgst || 0),
        sgst: parseFloat(item.sgst || 0),
        igst: parseFloat(item.igst || 0),
        cess: parseFloat(item.cess || 0)
    };
};

/**
 * Validate Invoice totals to ensure mathematical integrity.
 * This prevents manual tampering with the total/tax amounts in the request.
 */
const validateInvoiceTotals = (invoiceData) => {
    const { items, gstType } = invoiceData;
    const isInclusive = gstType === 'INC' || invoiceData.gst_type === 'INC';
    
    const receivedGrandTotal = parseFloat(invoiceData.grandTotal || invoiceData.grand_total || 0);
    const receivedSubtotal = parseFloat(invoiceData.subtotal || invoiceData.subtotal_amount || 0);
    const receivedTaxAmount = parseFloat(invoiceData.totalGST || invoiceData.tax_amount || 0);

    let calcSubtotal = 0;
    let calcTaxAmount = 0;
    let calcTotalDiscount = 0;

    for (const item of items) {
        const qty = parseFloat(item.qty || 0);
        const price = parseFloat(item.price || 0);
        const discountPercent = parseFloat(item.discount || item.discount_value || 0); // Using discount or discount_value as percentage
        const gstPercent = parseFloat(item.gst || 0);
        const hsn = item.hsn || '';

        // Added HSN Validation (Required if GST > 0)
        if (gstPercent > 0 && !hsn) {
            throw new Error(`Validation Error: HSN Code is required for taxable item "${item.name}"`);
        }

        // 1. Base Taxable Price (Back-calculate if inclusive)
        const lineWeight = isInclusive ? (1 + (gstPercent / 100)) : 1;
        const grossTaxablePrice = price / lineWeight;
        const grossTaxableLineAmount = grossTaxablePrice * qty;
        
        // 2. Discount on Taxable Value (Strictly Percentage based for now)
        const taxableDiscount = grossTaxableLineAmount * (discountPercent / 100);
        const taxableAmount = grossTaxableLineAmount - taxableDiscount;
        
        // 3. GST Calculation
        const itemGST = taxableAmount * (gstPercent / 100);
        
        calcSubtotal += grossTaxableLineAmount;
        calcTotalDiscount += taxableDiscount;
        calcTaxAmount += itemGST;
    }

    const calcTotalTaxable = calcSubtotal - calcTotalDiscount;
    const calcGrandTotal = calcTotalTaxable + calcTaxAmount;

    // Tolerance of 0.50 to account for possible cumulative rounding differences 
    // across many line items between Client JS and Server JS.
    const tolerance = 0.50; 

    const grandTotalDiff = Math.abs(calcGrandTotal - receivedGrandTotal);
    
    if (grandTotalDiff > tolerance) {
        throw new Error(`Financial Integrity Check Failed: Calculated Grand Total (${calcGrandTotal.toFixed(2)}) does not match Received Total (${receivedGrandTotal.toFixed(2)}). Possible data tampering or rounding error.`);
    }

    return true;
};


export const addInvoice = async (rawInvoiceData) => {
    const client = await pool.connect();
    try {
        const invoiceData = normalizeInvoiceHeader(rawInvoiceData);
        
        // Financial Integrity Check
        validateInvoiceTotals(invoiceData);

        await client.query('BEGIN');

        // Insert Invoice Header with new fields
        const invoiceResult = await client.query(
            `INSERT INTO invoices (
                company_id, invoice_number, customer_id, date, due_date, customer_name, mobile, 
                gst_type, payment_mode, amount_paid, subtotal, tax_amount, 
                grand_total, tds_amount, balance_due, status, remark, terms, created_by, account_id,
                cgst, sgst, igst, cess, place_of_supply,
                total_discount, total_taxable, invoice_type
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28) 
            RETURNING *`,
            [
                invoiceData.company_id,
                invoiceData.invoice_number,
                invoiceData.customer_id,
                invoiceData.date,
                invoiceData.due_date,
                invoiceData.customer_name,
                invoiceData.mobile,
                invoiceData.gst_type,
                invoiceData.payment_mode,
                invoiceData.amount_paid,
                invoiceData.subtotal,
                invoiceData.tax_amount,
                invoiceData.grand_total,
                invoiceData.tds_amount,
                invoiceData.balance_due,
                invoiceData.status,
                invoiceData.remark,
                invoiceData.terms,
                invoiceData.created_by,
                invoiceData.account_id,
                invoiceData.cgst,
                invoiceData.sgst,
                invoiceData.igst,
                invoiceData.cess,
                invoiceData.place_of_supply,
                invoiceData.total_discount,
                invoiceData.total_taxable,
                invoiceData.invoice_type
            ]
        );

        const newInvoice = invoiceResult.rows[0];

        // Financial/Inventory Recording (Only for non-draft invoices)
        if (invoiceData.status !== 'draft') {
            // Insert Invoice Items
            if (invoiceData.items && Array.isArray(invoiceData.items)) {
                for (const rawItem of invoiceData.items) {
                    const item = normalizeInvoiceItem(rawItem);
                    await client.query(
                        `INSERT INTO invoice_items (
                            invoice_id, item_id, name, description, hsn, qty, unit, 
                            price, discount, gst, taxable_amount, total_amount,
                            cgst, sgst, igst, cess,
                            discount_type, discount_value
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
                        [
                            newInvoice.id,
                            item.item_id,
                            item.name,
                            item.description,
                            item.hsn,
                            item.qty,
                            item.unit,
                            item.price,
                            item.discount,
                            item.gst,
                            item.taxable_amount,
                            item.total_amount,
                            item.cgst,
                            item.sgst,
                            item.igst,
                            item.cess,
                            item.discount_type,
                            item.discount_value
                        ]
                    );

                    // Inventory Update
                    if (item.item_id && invoiceData.status !== 'cancelled') {
                        await recordStockTransaction(client, {
                            company_id: invoiceData.company_id,
                            item_id: item.item_id,
                            date: invoiceData.date,
                            type: 'SALE',
                            qty: -item.qty,
                            reference: invoiceData.invoice_number,
                            linked_doc_id: newInvoice.id,
                            remarks: `Invoice ${invoiceData.invoice_number}`,
                            created_by: invoiceData.created_by
                        });
                    }
                }
            }

            // Insert Ledger Entry
            await addLedgerEntry(client, {
                company_id: invoiceData.company_id,
                party_id: invoiceData.customer_id,
                date: invoiceData.date,
                voucher_type: 'Invoice',
                voucher_number: invoiceData.invoice_number,
                debit: invoiceData.grand_total,
                credit: 0,
                remarks: `Invoice created: ${invoiceData.invoice_number}`,
                created_by: invoiceData.created_by
            });

            if (invoiceData.amount_paid > 0) {
                //payment entry in ledger transactions
                const paymentLedgerEntry = await addLedgerEntry(client, {
                    company_id: invoiceData.company_id,
                    party_id: invoiceData.customer_id,
                    date: invoiceData.date,
                    voucher_type: 'Payment',
                    voucher_number: invoiceData.invoice_number,
                    debit: 0,
                    credit: invoiceData.amount_paid,
                    remarks: `Payment received against invoice: ${invoiceData.invoice_number}`,
                    created_by: invoiceData.created_by
                });

                // Record in payments table
                await EntryPayment(client, {
                    companyId: invoiceData.company_id,
                    accountId: invoiceData.account_id,
                    partyId: invoiceData.customer_id,
                    ledgerTxnId: paymentLedgerEntry.id,
                    invoiceId: newInvoice.id,
                    date: invoiceData.date,
                    amount: invoiceData.amount_paid,
                    paymentMethod: invoiceData.payment_mode,
                    referenceNumber: `PAY-${invoiceData.invoice_number}`,
                    notes: `Payment for invoice ${invoiceData.invoice_number}`,
                    createdBy: invoiceData.created_by
                });

                // Update Account Balance if account_id is provided
                if (invoiceData.account_id) {
                    await updateAccountBalance(client, invoiceData.account_id, invoiceData.amount_paid);

                    // Register in ledger_transactions_account (Account Ledger)
                    await addLedgerAccountEntry(client, {
                        company_id: invoiceData.company_id,
                        cash_bank_account_id: invoiceData.account_id,
                        date: invoiceData.date,
                        type: 'Deposit',
                        amount: Math.abs(invoiceData.amount_paid),
                        reference: `PAY-${invoiceData.invoice_number}`,
                        party_id: invoiceData.customer_id,
                        remarks: `Payment received against invoice: ${invoiceData.invoice_number}`,
                        created_by: invoiceData.created_by
                    });
                }
            }
        } else {
            // If it IS a draft, we still need to insert invoice items for the UI to show them later
            if (invoiceData.items && Array.isArray(invoiceData.items)) {
                for (const rawItem of invoiceData.items) {
                    const item = normalizeInvoiceItem(rawItem);
                    await client.query(
                        `INSERT INTO invoice_items (
                            invoice_id, item_id, name, description, hsn, qty, unit, 
                            price, discount, gst, taxable_amount, total_amount,
                            cgst, sgst, igst, cess,
                            discount_type, discount_value
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
                        [
                            newInvoice.id,
                            item.item_id,
                            item.name,
                            item.description,
                            item.hsn,
                            item.qty,
                            item.unit,
                            item.price,
                            item.discount,
                            item.gst,
                            item.taxable_amount,
                            item.total_amount,
                            item.cgst,
                            item.sgst,
                            item.igst,
                            item.cess,
                            item.discount_type,
                            item.discount_value
                        ]
                    );
                }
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
        if (invoice.status === 'draft') throw new Error("Draft invoices cannot be cancelled, they should be deleted.");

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
        if (invoice.status !== 'cancelled' && invoice.status !== 'draft') {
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

export const updateInvoice = async (invoiceId, rawInvoiceData) => {
    const client = await pool.connect();
    try {
        const invoiceData = normalizeInvoiceHeader(rawInvoiceData);
        // Financial Integrity Check
        validateInvoiceTotals(invoiceData);

        await client.query('BEGIN');

        // To keep it simple and safe for stock/ledger, we'll:
        // 1. Fetch old invoice
        const oldInvoice = await getInvoiceById(invoiceId);
        if (!oldInvoice) throw new Error("Invoice not found");

        // 2. Reverse OLD stock and ledger
        if (oldInvoice.status !== 'cancelled' && oldInvoice.status !== 'draft') {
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
        await client.query(
            `UPDATE invoices SET 
                customer_id = $1, date = $2, due_date = $3, customer_name = $4, mobile = $5, 
                gst_type = $6, payment_mode = $7, amount_paid = $8, subtotal = $9, tax_amount = $10, 
                grand_total = $11, tds_amount = $12, balance_due = $13, status = $14, remark = $15, 
                terms = $16, account_id = $17, 
                cgst = $18, sgst = $19, igst = $20, cess = $21, place_of_supply = $22,
                total_discount = $24, total_taxable = $25, invoice_type = $26
            WHERE id = $23`,
            [
                invoiceData.customer_id || oldInvoice.customer_id,
                invoiceData.date || oldInvoice.date,
                invoiceData.due_date || oldInvoice.due_date,
                invoiceData.customer_name || oldInvoice.customer_name,
                invoiceData.mobile || oldInvoice.mobile,
                invoiceData.gst_type || oldInvoice.gst_type,
                invoiceData.payment_mode || oldInvoice.payment_mode,
                invoiceData.amount_paid || 0,
                invoiceData.subtotal || 0,
                invoiceData.tax_amount || 0,
                invoiceData.grand_total || 0,
                invoiceData.tds_amount || 0,
                invoiceData.balance_due || 0,
                invoiceData.status || oldInvoice.status,
                invoiceData.remark,
                invoiceData.terms,
                invoiceData.account_id,
                invoiceData.cgst || 0,
                invoiceData.sgst || 0,
                invoiceData.igst || 0,
                invoiceData.cess || 0,
                invoiceData.place_of_supply || oldInvoice.place_of_supply,
                invoiceId,
                invoiceData.total_discount,
                invoiceData.total_taxable,
                invoiceData.invoice_type
            ]
        );

        // 4. Update Items (Delete and Re-insert)
        await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [invoiceId]);
        
        if (invoiceData.items && Array.isArray(invoiceData.items)) {
            for (const rawItem of invoiceData.items) {
                const item = normalizeInvoiceItem(rawItem);
                await client.query(
                    `INSERT INTO invoice_items (
                        invoice_id, item_id, name, description, hsn, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount,
                        cgst, sgst, igst, cess,
                        discount_type, discount_value
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
                    [
                        invoiceId,
                        item.item_id,
                        item.name,
                        item.description,
                        item.hsn,
                        item.qty,
                        item.unit,
                        item.price,
                        item.discount,
                        item.gst,
                        item.taxable_amount,
                        item.total_amount,
                        item.cgst,
                        item.sgst,
                        item.igst,
                        item.cess,
                        item.discount_type,
                        item.discount_value
                    ]
                );

                // 5. Add NEW stock and ledger
                if (item.item_id && invoiceData.status !== 'cancelled' && invoiceData.status !== 'draft') {
                    await recordStockTransaction(client, {
                        company_id: invoiceData.company_id,
                        item_id: item.item_id,
                        date: invoiceData.date || new Date().toISOString().split('T')[0],
                        type: 'SALE',
                        qty: -item.qty,
                        reference: invoiceData.invoice_number || oldInvoice.invoice_number,
                        linked_doc_id: invoiceId,
                        remarks: `Updated via Invoice ${invoiceData.invoice_number || oldInvoice.invoice_number}`,
                        created_by: invoiceData.created_by
                    });
                }
            }
        }

        if (invoiceData.status !== 'cancelled' && invoiceData.status !== 'draft') {
            // New Ledger Entry
            await addLedgerEntry(client, {
                company_id: invoiceData.company_id,
                party_id: invoiceData.customer_id || oldInvoice.customer_id,
                date: invoiceData.date || new Date(),
                voucher_type: 'Invoice',
                voucher_number: invoiceData.invoice_number || oldInvoice.invoice_number,
                debit: invoiceData.grand_total,
                credit: 0,
                remarks: invoiceData.remark || `Updated Invoice ${invoiceData.invoice_number || oldInvoice.invoice_number}`,
                created_by: invoiceData.created_by
            });

            // Payment Update
            if (invoiceData.amount_paid > 0) {
                await updateAccountBalance(client, invoiceData.account_id, invoiceData.amount_paid);
                
                // Add account ledger entry
                await addLedgerAccountEntry(client, {
                    company_id: invoiceData.company_id,
                    cash_bank_account_id: invoiceData.account_id,
                    date: invoiceData.date || new Date(),
                    type: 'Deposit',
                    amount: invoiceData.amount_paid,
                    reference: invoiceData.invoice_number || oldInvoice.invoice_number,
                    party_id: invoiceData.customer_id || oldInvoice.customer_id,
                    remarks: `Payment for Updated Invoice ${invoiceData.invoice_number || oldInvoice.invoice_number}`,
                    created_by: invoiceData.created_by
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
