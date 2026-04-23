import * as purchaseServices from './purchase_bills.services.js';
import { clearCache } from '../../middlewares/cache.js';

export const addPurchaseBillController = async (req, res, next) => {
    try {
        const {
            bill_number, supplier_id, date, due_date, supplier_name, mobile,
            gst_type, payment_mode, amount_paid, subtotal, tax_amount,
            grand_total, tds_amount, balance_due, status, remark, terms, items, account_id
        } = req.body;

        const billData = {
            bill_number, supplier_id, date, due_date, supplier_name, mobile,
            gst_type, payment_mode, amount_paid, subtotal, tax_amount,
            grand_total, tds_amount, balance_due, status, remark, terms, items, account_id,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const newBill = await purchaseServices.addPurchaseBill(billData);

        // Invalidate caches
        clearCache("/api/v1/purchase_bills", req.currentCompanyId);
        clearCache("inventory", req.currentCompanyId);
        clearCache("ledger", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.status(201).json({
            success: true,
            message: 'Purchase Bill added successfully',
            data: newBill
        });
    } catch (error) {
        next(error);
    }
};

export const getPurchaseBillsController = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search = '', supplierId = '' } = req.query;
        const company = req.currentCompanyId;
        const result = await purchaseServices.getPurchaseBills(
            company, 
            parseInt(page), 
            parseInt(limit), 
            search, 
            supplierId
        );
        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

export const getPurchaseBillByIdController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const bill = await purchaseServices.getPurchaseBillById(id, req.currentCompanyId);

        if (!bill) {
            return res.status(404).json({
                success: false,
                message: 'Purchase Bill not found'
            });
        }

        res.status(200).json({
            success: true,
            data: bill
        });
    } catch (error) {
        next(error);
    }
};
