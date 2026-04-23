import * as paymentService from "./payment.services.js";
import { clearCache } from "../../middlewares/cache.js";

export const getPayments = async (req, res) => {
    try {
        console.log("getPayments called. User:", req.user?.id, "Query:", req.query);
        const companyId = req.currentCompanyId;
        
        if (!companyId) {
            console.warn("getPayments: Company ID missing after middleware");
            return res.status(400).json({
                success: false,
                message: "Company ID is required"
            });
        }

        const { page, limit, search, partyId, type, invoiceId, purchaseId } = req.query;

        const data = await paymentService.getPayments({
            companyId,
            page: parseInt(page) || 1,
            limit: parseInt(limit) || 10,
            search: search || '',
            partyId: partyId || '',
            type: type || '',
            invoiceId: invoiceId || '',
            purchaseId: purchaseId || ''
        });

        console.log("getPayments: Success. Items found:", data.items.length);
        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error("getPayments Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const createPayment = async (req, res) => {
    try {
        console.log("createPayment called. User:", req.user?.id, "Body:", req.body);
        const companyId = req.currentCompanyId;

        if (!companyId) {
            console.warn("createPayment: Company ID missing after middleware");
            return res.status(400).json({
                success: false,
                message: "Company ID is required"
            });
        }

        const paymentData = {
            ...req.body,
            companyId,
            createdBy: req.user?.id
        };

        const result = await paymentService.EntryPayment(null, paymentData);
        
        // Invalidate caches
        clearCache("payments", companyId);
        clearCache("ledger", companyId);
        clearCache("dashboard", companyId);

        console.log("createPayment: Success. ID:", result.id);
        res.status(201).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error("createPayment Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
