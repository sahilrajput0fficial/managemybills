import * as ledgerAccountService from "./ledger_account.services.js";

export const getLedgerAccount = async (req, res, next) => {
    try {
        const companyId = req.currentCompanyId;
        const { accountId } = req.params;
        
        const entries = await ledgerAccountService.getLedgerAccountEntries({ 
            ...req.query, 
            companyId: companyId,
            accountId: accountId !== 'all' ? accountId : null
        });
        
        res.status(200).json({ success: true, data: entries });
    } catch (err) {
        next(err);
    }
};

export const getAllLedgerAccounts = async (req, res, next) => {
    try {
        const companyId = req.currentCompanyId;
        
        const entries = await ledgerAccountService.getLedgerAccountEntries({ 
            ...req.query, 
            companyId: companyId
        });
        
        res.status(200).json({ success: true, data: entries });
    } catch (err) {
        next(err);
    }
};
