import * as purchaseServices from './purchases.services.js';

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

export const addPurchaseOrderController = async (req, res, next) => {
    try {
        const {
            order_number, supplier_id, date, due_date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, terms, items
        } = req.body;

        const orderData = {
            order_number, supplier_id, date, due_date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, terms, items,
            company_id: req.currentCompanyId,           
            created_by: req.user.id
        };
        const newOrder = await purchaseServices.addPurchaseOrder(orderData);
        res.status(201).json({
            success: true,
            message: 'Purchase Order added successfully',
            data: newOrder
        });
    } catch (error) {
        next(error);
    }
};

export const getPurchaseOrdersController = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const result = await purchaseServices.getPurchaseOrders(
            req.currentCompanyId, 
            parseInt(page), 
            parseInt(limit), 
            search
        );
        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

export const addPurchaseReturnController = async (req, res, next) => {
    try {
        const {
            return_number, bill_id, supplier_id, date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, items
        } = req.body;

        const returnData = {
            return_number, bill_id, supplier_id, date, supplier_name,
            mobile, gst_type, subtotal, tax_amount, grand_total, status,
            remark, items,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const newReturn = await purchaseServices.addPurchaseReturn(returnData);
        res.status(201).json({
            success: true,
            message: 'Purchase Return added successfully',
            data: newReturn
        });
    } catch (error) {
        next(error);
    }
};

export const getPurchaseReturnsController = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const result = await purchaseServices.getPurchaseReturns(
            req.currentCompanyId, 
            parseInt(page), 
            parseInt(limit), 
            search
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
