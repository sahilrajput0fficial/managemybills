import * as salesOrderService from './sales_orders.services.js';

export const addSalesOrderController = async (req, res) => {
    try {
        const orderData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const result = await salesOrderService.addSalesOrder(orderData);
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error creating sales order' });
    }
};

export const getSalesOrdersController = async (req, res) => {
    try {
        const companyId = req.currentCompanyId;
        const { page = 1, limit = 10, search = '' } = req.query;
        if (!companyId) {
            return res.status(400).json({ message: 'Company ID is required' });
        }
        const result = await salesOrderService.getSalesOrders(companyId, parseInt(page), parseInt(limit), search);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error fetching sales orders' });
    }
};
