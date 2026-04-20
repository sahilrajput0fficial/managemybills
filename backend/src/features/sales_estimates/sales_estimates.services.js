import pool from "../../config/db.js";
import { addInvoice } from "../invoices/invoices.services.js";

/**
 * Normalize Estimate Header to handle both frontend camelCase and backend snake_case.
 */
const normalizeEstimateHeader = (data) => {
    return {
        company_id: data.company_id,
        estimate_number: data.estimateNumber || data.estimate_number,
        customer_id: data.customerId || data.customer_id || null,
        date: data.date || new Date().toISOString().split('T')[0],
        expiry_date: data.expiryDate || data.expiry_date,
        customer_name: data.customerName || data.customer_name || data.customer,
        mobile: data.mobile,
        gst_type: data.gstType || data.gst_type || 'EXC',
        subtotal: parseFloat(data.subtotal || 0),
        tax_amount: parseFloat(data.taxAmount || data.tax_amount || 0),
        grand_total: parseFloat(data.grandTotal || data.grand_total || 0),
        status: data.status || 'draft',
        remark: data.remark,
        terms: data.terms,
        created_by: data.created_by,
        cgst: parseFloat(data.cgst || 0),
        sgst: parseFloat(data.sgst || 0),
        igst: parseFloat(data.igst || 0),
        cess: parseFloat(data.cess || 0),
        place_of_supply: data.placeOfSupply || data.place_of_supply,
        total_discount: parseFloat(data.totalDiscount || data.total_discount || 0),
        total_taxable: parseFloat(data.totalTaxable || data.total_taxable || 0),
        tds_amount: parseFloat(data.tdsAmount || data.tds_amount || 0),
        items: data.items || []
    };
};

/**
 * Normalize Estimate Item to handle both camelCase and snake_case.
 */
const normalizeEstimateItem = (item) => {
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
        discount_value: parseFloat(item.discountValue || item.discount_value || item.discount || 0),
        gst: parseFloat(item.gst || 0),
        taxable_amount: parseFloat(item.taxableAmount || item.taxable_amount || 0),
        total_amount: parseFloat(item.totalAmount || item.total_amount || 0),
        cgst: parseFloat(item.cgst || 0),
        sgst: parseFloat(item.sgst || 0),
        igst: parseFloat(item.igst || 0),
        cess: parseFloat(item.cess || 0)
    };
};

/**
 * Validate Estimate totals to ensure mathematical integrity.
 */
const validateEstimateTotals = (estimateData) => {
    const { items, gst_type } = estimateData;
    const isInclusive = gst_type === 'INC';
    
    const receivedGrandTotal = parseFloat(estimateData.grand_total || 0);

    let calcSubtotal = 0;
    let calcTaxAmount = 0;
    let calcTotalDiscount = 0;

    for (const item of items) {
        const qty = parseFloat(item.qty || 0);
        const price = parseFloat(item.price || 0);
        const discountValue = parseFloat(item.discount_value || item.discount || 0);
        const discountType = item.discount_type || 'percentage';
        const gstPercent = parseFloat(item.gst || 0);

        // HSN Validation (Required if GST > 0)
        if (gstPercent > 0 && !item.hsn) {
            throw new Error(`Validation Error: HSN Code is required for taxable item "${item.name}"`);
        }

        const lineWeight = isInclusive ? (1 + (gstPercent / 100)) : 1;
        const grossTaxablePrice = price / lineWeight;
        const grossTaxableLineAmount = grossTaxablePrice * qty;
        
        let itemDiscountAmount = 0;
        if (discountType === 'amount') {
            itemDiscountAmount = discountValue;
        } else {
            itemDiscountAmount = grossTaxableLineAmount * (discountValue / 100);
        }

        const taxableAmount = grossTaxableLineAmount - itemDiscountAmount;
        const itemGST = taxableAmount * (gstPercent / 100);
        
        calcSubtotal += grossTaxableLineAmount;
        calcTotalDiscount += itemDiscountAmount;
        calcTaxAmount += itemGST;
    }

    const calcTotalTaxable = calcSubtotal - calcTotalDiscount;
    const calcGrandTotal = calcTotalTaxable + calcTaxAmount;

    const tolerance = 1.00; // slightly higher tolerance for estimates
    const grandTotalDiff = Math.abs(calcGrandTotal - receivedGrandTotal);
    
    if (grandTotalDiff > tolerance) {
        throw new Error(`Financial Integrity Check Failed: Calculated Grand Total (${calcGrandTotal.toFixed(2)}) does not match Received Total (${receivedGrandTotal.toFixed(2)}).`);
    }

    return true;
};

export const addSalesEstimate = async (rawEstimateData) => {
    const estimateData = normalizeEstimateHeader(rawEstimateData);
    validateEstimateTotals(estimateData);

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Insert Estimate Header
        const result = await client.query(
            `INSERT INTO sales_estimates (
                company_id, estimate_number, customer_id, date, expiry_date,
                customer_name, mobile, gst_type, subtotal, tax_amount, grand_total,
                status, remark, terms, created_by,
                cgst, sgst, igst, cess, place_of_supply,
                total_discount, total_taxable, tds_amount
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23) 
            RETURNING *`,
            [
                estimateData.company_id, estimateData.estimate_number, estimateData.customer_id, 
                estimateData.date, estimateData.expiry_date, estimateData.customer_name, 
                estimateData.mobile, estimateData.gst_type, estimateData.subtotal, 
                estimateData.tax_amount, estimateData.grand_total,
                estimateData.status, estimateData.remark, estimateData.terms, estimateData.created_by,
                estimateData.cgst, estimateData.sgst, estimateData.igst, estimateData.cess, estimateData.place_of_supply,
                estimateData.total_discount, estimateData.total_taxable, estimateData.tds_amount
            ]
        );

        const newEstimate = result.rows[0];

        // Insert Estimate Items
        if (estimateData.items && Array.isArray(estimateData.items)) {
            for (const rawItem of estimateData.items) {
                const item = normalizeEstimateItem(rawItem);
                await client.query(
                    `INSERT INTO sales_estimate_items (
                        estimate_id, item_id, name, description, hsn, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount,
                        cgst, sgst, igst, cess, discount_type, discount_value
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
                    [
                        newEstimate.id, item.item_id, item.name, item.description, item.hsn, item.qty, item.unit, 
                        item.price, item.discount, item.gst, item.taxable_amount, item.total_amount,
                        item.cgst, item.sgst, item.igst, item.cess, item.discount_type, item.discount_value
                    ]
                );
            }
        }

        await client.query('COMMIT');
        return newEstimate;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const updateSalesEstimate = async (id, rawEstimateData) => {
    const estimateData = normalizeEstimateHeader(rawEstimateData);
    validateEstimateTotals(estimateData);

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Update Estimate Header
        const result = await client.query(
            `UPDATE sales_estimates SET 
                estimate_number = $1, customer_id = $2, date = $3, expiry_date = $4,
                customer_name = $5, mobile = $6, gst_type = $7, subtotal = $8, 
                tax_amount = $9, grand_total = $10, status = $11, remark = $12, 
                terms = $13, cgst = $14, sgst = $15, igst = $16, cess = $17, 
                place_of_supply = $18, total_discount = $19, total_taxable = $20, 
                tds_amount = $21, updated_at = CURRENT_TIMESTAMP
            WHERE id = $22 AND company_id = $23
            RETURNING *`,
            [
                estimateData.estimate_number, estimateData.customer_id, estimateData.date, 
                estimateData.expiry_date, estimateData.customer_name, estimateData.mobile, 
                estimateData.gst_type, estimateData.subtotal, estimateData.tax_amount, 
                estimateData.grand_total, estimateData.status, estimateData.remark, 
                estimateData.terms, estimateData.cgst, estimateData.sgst, estimateData.igst, 
                estimateData.cess, estimateData.place_of_supply, estimateData.total_discount, 
                estimateData.total_taxable, estimateData.tds_amount, id, estimateData.company_id
            ]
        );

        if (result.rowCount === 0) {
            throw new Error("Estimate not found or unauthorized");
        }

        const updatedEstimate = result.rows[0];

        // Delete existing items
        await client.query('DELETE FROM sales_estimate_items WHERE estimate_id = $1', [id]);

        // Insert New Items
        if (estimateData.items && Array.isArray(estimateData.items)) {
            for (const rawItem of estimateData.items) {
                const item = normalizeEstimateItem(rawItem);
                await client.query(
                    `INSERT INTO sales_estimate_items (
                        estimate_id, item_id, name, description, hsn, qty, unit, 
                        price, discount, gst, taxable_amount, total_amount,
                        cgst, sgst, igst, cess, discount_type, discount_value
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
                    [
                        id, item.item_id, item.name, item.description, item.hsn, item.qty, item.unit, 
                        item.price, item.discount, item.gst, item.taxable_amount, item.total_amount,
                        item.cgst, item.sgst, item.igst, item.cess, item.discount_type, item.discount_value
                    ]
                );
            }
        }

        await client.query('COMMIT');
        return updatedEstimate;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

export const deleteSalesEstimate = async (id, company_id) => {
    // Soft delete logic if needed, but for now simple delete
    const result = await pool.query(
        'DELETE FROM sales_estimates WHERE id = $1 AND company_id = $2 RETURNING *',
        [id, company_id]
    );
    if (result.rowCount === 0) {
        throw new Error("Estimate not found or unauthorized");
    }
    return result.rows[0];
};

export const getSalesEstimateById = async (id, company_id) => {
    const estimateResult = await pool.query(
        'SELECT * FROM sales_estimates WHERE id = $1 AND company_id = $2',
        [id, company_id]
    );
    if (estimateResult.rowCount === 0) return null;

    const itemsResult = await pool.query(
        'SELECT * FROM sales_estimate_items WHERE estimate_id = $1 ORDER BY id ASC',
        [id]
    );

    return { ...estimateResult.rows[0], items: itemsResult.rows };
};

export const getSalesEstimates = async (company_id, page = 1, limit = 10, search = '') => {
    if (!company_id) {
        throw new Error("Company ID is required");
    }
    const offset = (page - 1) * limit;
    const searchQuery = `%${search}%`;
    
    const countResult = await pool.query(
        'SELECT COUNT(*) FROM sales_estimates WHERE company_id = $1 AND (estimate_number ILIKE $2 OR customer_name ILIKE $2)',
        [company_id, searchQuery]
    );
    const totalCount = parseInt(countResult.rows[0].count);

    const result = await pool.query(
        'SELECT * FROM sales_estimates WHERE company_id = $1 AND (estimate_number ILIKE $2 OR customer_name ILIKE $2) ORDER BY created_at DESC OFFSET $3 LIMIT $4',
        [company_id, searchQuery, offset, limit]
    );

    return { items: result.rows, totalCount };
};

export const convertToInvoice = async (id, company_id, invoiceDataOverrides = {}) => {
    const estimate = await getSalesEstimateById(id, company_id);
    if (!estimate) throw new Error("Estimate not found");

    // Map estimate data to invoice data
    const invoiceData = {
        ...estimate,
        ...invoiceDataOverrides,
        status: 'confirmed',
        invoice_type: 'Sales',
        // items are already in the right format if we mapped them in getSalesEstimateById
    };

    // Remove estimate specific fields that might clash or are not needed
    delete invoiceData.id;
    delete invoiceData.estimate_number;
    delete invoiceData.expiry_date;
    delete invoiceData.created_at;
    delete invoiceData.updated_at;

    const result = await addInvoice(invoiceData);
    
    // Mark estimate as converted
    await pool.query(
        'UPDATE sales_estimates SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['converted', id]
    );

    return result;
};
