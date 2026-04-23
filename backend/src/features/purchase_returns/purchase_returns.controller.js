import * as purchaseServices from './purchase_returns.services.js';
import { clearCache } from '../../middlewares/cache.js';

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
        
        // Invalidate caches
        clearCache("inventory", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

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
