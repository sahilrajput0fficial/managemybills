import * as purchaseServices from './purchase_orders.services.js';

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
