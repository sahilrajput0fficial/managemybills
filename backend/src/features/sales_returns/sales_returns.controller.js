import * as salesReturnService from './sales_returns.services.js';
import { clearCache } from '../../middlewares/cache.js';

export const addSalesReturnController = async (req, res) => {
    try {
        const returnData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const result = await salesReturnService.addSalesReturn(returnData);
        
        // Invalidate caches
        clearCache("inventory", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error creating sales return' });
    }
};

export const getSalesReturnsController = async (req, res) => {
    try {
        const companyId = req.currentCompanyId;
        const { page = 1, limit = 10, search = '' } = req.query;
        if (!companyId) {
            return res.status(400).json({ message: 'Company ID is required' });
        }
        const result = await salesReturnService.getSalesReturns(companyId, parseInt(page), parseInt(limit), search);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error fetching sales returns' });
    }
};
