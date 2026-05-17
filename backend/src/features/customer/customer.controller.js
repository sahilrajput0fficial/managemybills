import { getCustomers, createCustomer, getPartyById, updateCustomer, softDeleteParty } from "./customer.services.js";
import { clearCache } from "../../middlewares/cache.js";

export const createCustomerController = async (req, res, next) => {
    try {
        let data = {
            ...req.body,
            company_id: req.currentCompanyId,
            user: req.user.id
        };
        const result = await createCustomer(data);

        // Invalidate caches
        clearCache("customer", req.currentCompanyId);
        clearCache("usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.status(201).json({
            success: true,
            message: "Customer created successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}


export const getCustomerController = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const company_id = req.currentCompanyId;
        const user = req.user.id;
        const search = req.query.search || '';
        const { data, totalCount } = await getCustomers(user, limit, offset, company_id, search);

        res.status(200).json({
            success: true,
            message: "Customers fetched successfully",
            data,
            totalCount
        });
    } catch (error) {
        next(error);
    }
}



export const getPartyByIdController = async (req, res, next) => {
    try {
        const id = req.params.id;
        let result = await getPartyById(id);
        if (!result) {
            return res.status(404).json({ success: false, message: "Party not found" });
        }
        res.status(200).json({
            success: true,
            message: "Party fetched successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}




export const updateCustomerController = async (req, res, next) => {
    try {
        const id = req.params.id;
        const data = {
            ...req.body,
            updated_by: req.user.id,
            company_id: req.currentCompanyId
        };
        let result = await updateCustomer(id, data);

        // Invalidate caches
        clearCache("customer", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}

export const softDeletePartyController = async (req, res, next) => {
    try {
        const { id } = req.params;
        await softDeleteParty(id, req.currentCompanyId, req.user.id);

        // Invalidate caches
        clearCache("customer", req.currentCompanyId);
        clearCache("supplier", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);
        clearCache("usage", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Party moved to recycle bin"
        });
    } catch (error) {
        next(error);
    }
}