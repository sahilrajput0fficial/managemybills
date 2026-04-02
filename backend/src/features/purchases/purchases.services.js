import pool from "../../config/db.js";
import { addLedgerEntry } from "../ledger/ledger.services.js";
import { updateAccountBalance } from "../accounts/accounts.services.js";
import { EntryPayment } from "../payments/payment.services.js";
import { addLedgerAccountEntry } from "../ledger/ledger_account.services.js";
import { updateStock } from "../items/items.services.js";

export const addPurchaseBill = async (billData) => {
    if (!billData.company_id) {
        throw new Error("Company ID is required for addPurchaseBill");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id,
            bill_number,
            supplier_id,
            date,
            due_date,
            supplier_name,
            mobile,
            gst_type,
            payment_mode,
            amount_paid,
            subtotal,
            tax_amount,
            grand_total,
            tds_amount,
            balance_due,
            status,
            remark,
            terms,
            items,
            created_by,
            account_id
        } = billData;

        // Insert Bill Header
        const billResult = await client.query(
            `INSERT INTO purchase_bills (
                company_id, bill_number, supplier_id, date, due_date, supplier_name, mobile, 
                gst_type, payment_mode, amount_paid, subtotal, tax_amount, 
                grand_total, tds_amount, balance_due, status, remark, terms, created_by, account_id
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) 
            RETURNING *`,
            [
                company_id,
                bill_number,
                supplier_id || null,
                date || new Date().toISOString().split('T')[0],
                due_date || null,
                supplier_name,
                mobile,
                gst_type || 'EXC',
                payment_mode || 'Cash',
                amount_paid || 0,
                subtotal || 0,
                tax_amount || 0,
                grand_total || 0,
                tds_amount || 0,
                balance_due || 0,
                status || 'Confirmed',
                remark,
                terms,
                created_by || null,
                account_id || null
            ]
        );

        const newBill = billResult.rows[0];

        // Insert Bill Items and Update Stock
        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO purchase_bill_items (
                        bill_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [
                        newBill.id,
                        item.item_id || item.itemId || null,
                        item.name,
                        item.description || '',
                        item.qty,
                        item.unit,
                        item.price,
                        item.discount,
                        item.gst,
                        item.taxable_amount || 0,
                        item.total_amount || 0
                    ]
                );

                // Update Stock (Purchasing increases stock)
                if (item.item_id || item.itemId) {
                    await updateStock(client, item.item_id || item.itemId, item.qty);
                }
            }
        }

        // Insert Ledger Entry (Purchase is a Credit for the supplier's perspective in our books, but here we track Party Balance)
        // Usually, Purchase means we owe money: Credit the Party
        await addLedgerEntry(client, {
            company_id,
            party_id: supplier_id,
            date: date || new Date(),
            voucher_type: 'Purchase Bill',
            voucher_number: bill_number,
            debit: 0,
            credit: grand_total,
            remarks: `Purchase Bill created: ${bill_number}`,
            created_by
        });

        if (amount_paid > 0) {
            // Record Payment (Debit the Party)
            const paymentLedgerEntry = await addLedgerEntry(client, {
                company_id,
                party_id: supplier_id,
                date: date || new Date(),
                voucher_type: 'Payment Out',
                voucher_number: bill_number,
                debit: amount_paid,
                credit: 0,
                remarks: `Payment made against bill: ${bill_number}`,
                created_by
            });

            // Record in payments table
            await EntryPayment(client, {
                companyId: company_id,
                accountId: account_id,
                partyId: supplier_id,
                ledgerTxnId: paymentLedgerEntry.id,
                billId: newBill.id, // Note: I might need to update EntryPayment to handle billId
                date: date || new Date(),
                amount: amount_paid,
                paymentMethod: payment_mode,
                referenceNumber: `PAY-PUR-${bill_number}`,
                notes: `Payment for purchase bill ${bill_number}`,
                createdBy: created_by
            });

            // Update Account Balance
            if (account_id) {
                // Payment OUT reduces bank/cash balance
                await updateAccountBalance(client, account_id, -amount_paid);

                // Register in account ledger
                await addLedgerAccountEntry(client, {
                    company_id,
                    cash_bank_account_id: account_id,
                    date: date || new Date(),
                    type: 'Withdrawal',
                    amount: amount_paid,
                    reference: `PAY-PUR-${bill_number}`,
                    party_id: supplier_id,
                    remarks: `Payment made for purchase bill: ${bill_number}`,
                    created_by
                });
            }
        }

        await client.query('COMMIT');
        return newBill;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getPurchaseBills = async (companyId, page = 1, limit = 10, search = '', supplierId = '') => {
    if (!companyId) {
        throw new Error("Company ID is required for getPurchaseBills");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;

        let query = `SELECT COUNT(*) FROM purchase_bills WHERE company_id = $1 AND (bill_number ILIKE $2 OR supplier_name ILIKE $2)`;
        let values = [companyId, searchQuery];

        if (supplierId) {
            values.push(supplierId);
            query += ` AND supplier_id = $${values.length}`;
        }

        const countResult = await pool.query(query, values);
        const totalCount = parseInt(countResult.rows[0].count);

        let dataQuery = `SELECT * FROM purchase_bills WHERE company_id = $1 AND (bill_number ILIKE $2 OR supplier_name ILIKE $2)`;
        let dataValues = [companyId, searchQuery];

        if (supplierId) {
            dataValues.push(supplierId);
            dataQuery += ` AND supplier_id = $${dataValues.length}`;
        }

        dataQuery += ` ORDER BY created_at DESC OFFSET $${dataValues.length + 1} LIMIT $${dataValues.length + 2}`;
        dataValues.push(offset, limit);

        const result = await pool.query(dataQuery, dataValues);

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};

export const addPurchaseOrder = async (orderData) => {
    if (!orderData.company_id) {
        throw new Error("Company ID is required for addPurchaseOrder");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id, order_number, supplier_id, date, due_date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, terms, items, created_by
        } = orderData;

        const result = await client.query(
            `INSERT INTO purchase_orders (
                company_id, order_number, supplier_id, date, due_date, supplier_name, mobile, 
                gst_type, subtotal, tax_amount, grand_total, status, remark, terms, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) 
            RETURNING *`,
            [company_id, order_number, supplier_id || null, date || new Date(), due_date || null, supplier_name, mobile, gst_type, subtotal, tax_amount, grand_total, status || 'Draft', remark, terms, created_by || null]
        );

        const newOrder = result.rows[0];

        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO purchase_order_items (
                        order_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [newOrder.id, item.item_id || item.itemId, item.name, item.description, item.qty, item.unit, item.price, item.discount, item.gst, item.taxable_amount, item.total_amount]
                );
            }
        }

        await client.query('COMMIT');
        return newOrder;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getPurchaseOrders = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required for getPurchaseOrders");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM purchase_orders WHERE company_id = $1 AND (order_number ILIKE $2 OR supplier_name ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM purchase_orders WHERE company_id = $1 AND (order_number ILIKE $2 OR supplier_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};

export const addPurchaseReturn = async (returnData) => {
    if (!returnData.company_id) {
        throw new Error("Company ID is required for addPurchaseReturn");
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            company_id, return_number, bill_id, supplier_id, date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, items, created_by
        } = returnData;

        const result = await client.query(
            `INSERT INTO purchase_returns (
                company_id, return_number, bill_id, supplier_id, date, supplier_name, mobile, 
                gst_type, subtotal, tax_amount, grand_total, status, remark, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) 
            RETURNING *`,
            [company_id, return_number, bill_id || null, supplier_id || null, date || new Date(), supplier_name, mobile, gst_type, subtotal, tax_amount, grand_total, status || 'Confirmed', remark, created_by || null]
        );

        const newReturn = result.rows[0];

        if (items && Array.isArray(items)) {
            for (const item of items) {
                await client.query(
                    `INSERT INTO purchase_return_items (
                        return_id, item_id, name, description, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [newReturn.id, item.item_id || item.itemId, item.name, item.description, item.qty, item.unit, item.price, item.discount, item.gst, item.taxable_amount, item.total_amount]
                );

                // Update Stock (Return decreases stock)
                if (item.item_id || item.itemId) {
                    await updateStock(client, item.item_id || item.itemId, -item.qty);
                }
            }
        }

        // Ledger Entry: Debit the Party (reduces our payable)
        await addLedgerEntry(client, {
            company_id,
            party_id: supplier_id,
            date: date || new Date(),
            voucher_type: 'Purchase Return',
            voucher_number: return_number,
            debit: grand_total,
            credit: 0,
            remarks: `Purchase Return created: ${return_number}`,
            created_by
        });

        await client.query('COMMIT');
        return newReturn;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const getPurchaseReturns = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required for getPurchaseReturns");
    }
    try {
        const offset = (page - 1) * limit;
        const searchQuery = `%${search}%`;
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM purchase_returns WHERE company_id = $1 AND (return_number ILIKE $2 OR supplier_name ILIKE $2)',
            [company_id, searchQuery]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        const result = await pool.query(
            'SELECT * FROM purchase_returns WHERE company_id = $1 AND (return_number ILIKE $2 OR supplier_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
            [company_id, searchQuery, offset, limit]
        );

        return { items: result.rows, totalCount };
    } catch (err) {
        throw err;
    }
};

export const getPurchaseBillById = async (billId, companyId) => {
    if (!companyId) {
        throw new Error("Company ID is required for getPurchaseBillById");
    }
    try {
        const billResult = await pool.query(
            'SELECT * FROM purchase_bills WHERE id = $1 AND company_id = $2',
            [billId, companyId]
        );

        if (billResult.rows.length === 0) return null;

        const bill = billResult.rows[0];

        const itemsResult = await pool.query(
            'SELECT * FROM purchase_bill_items WHERE bill_id = $1',
            [billId]
        );

        bill.items = itemsResult.rows;
        return bill;
    } catch (err) {
        throw err;
    }
};
