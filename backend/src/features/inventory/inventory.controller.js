import { getStockLedger } from "./inventory.services.js";

export const getStockLedgerController = async (req, res) => {
    try {
        const companyId = req.currentCompanyId;
        const { 
            page = 1, 
            limit = 10, 
            search = '', 
            item_id, 
            godown_id, 
            fromDate, 
            toDate,
            type
        } = req.query;

        const result = await getStockLedger(companyId, {
            page,
            limit,
            search,
            item_id,
            godown_id,
            fromDate,
            toDate,
            type
        });

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error("Error in getStockLedgerController:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching stock ledger"
        });
    }
};
