import * as ledgerService from "./ledger.services.js";

export const getLedger = async (req, res, next) => {
    try {
        const { companyId } = req.query;
        const entries = await ledgerService.getLedgerEntries({ 
            ...req.query, 
            companyId: companyId || req.user?.company_id 
        });
        res.status(200).json({ success: true, data: entries });
    } catch (err) {
        next(err);
    }
};
