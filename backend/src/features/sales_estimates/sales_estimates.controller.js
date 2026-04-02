import * as salesEstimateService from './sales_estimates.services.js';

export const addSalesEstimateController = async (req, res) => {
    try {
        const estimateData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const result = await salesEstimateService.addSalesEstimate(estimateData);
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error creating sales estimate' });
    }
};

export const getSalesEstimatesController = async (req, res) => {
    try {
        const companyId = req.currentCompanyId;
        const { page = 1, limit = 10, search = '' } = req.query;
        if (!companyId) {
            return res.status(400).json({ message: 'Company ID is required' });
        }
        const result = await salesEstimateService.getSalesEstimates(companyId, parseInt(page), parseInt(limit), search);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error fetching sales estimates' });
    }
};
