import * as ledgerService from "./ledger.services.js";

export const getLedger = async (req, res, next) => {
    try {
        const companyId = req.currentCompanyId;
        const entries = await ledgerService.getLedgerEntries({ 
            ...req.query, 
            companyId: companyId
        });
        res.status(200).json({ success: true, data: entries });
    } catch (err) {
        next(err);
    }
};
