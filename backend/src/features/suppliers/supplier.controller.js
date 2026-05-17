import { createSupplier, getSuppliers } from "./supplier.services.js";
import { softDeleteParty } from "../customer/customer.services.js";
import { clearCache } from "../../middlewares/cache.js";

export const createSupplierController = async (req, res, next) => {
    try {
        let data = req.body;
        data.user = req.user.id;
        const result = await createSupplier(data);

        // Invalidate caches
        clearCache("supplier", req.currentCompanyId);
        clearCache("usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.status(201).json({
            success: true,
            message: "Supplier created successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }

}


export const getSupplierController = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const company_id = req.currentCompanyId;
        const user = req.user.id;
        const { data, totalCount } = await getSuppliers(user, limit, offset, company_id);

        res.status(200).json({
            success: true,
            message: "Suppliers fetched successfully",
            data,
            totalCount
        });
    } catch (error) {
        next(error);
    }
}

export const softDeleteSupplierController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const companyId = req.currentCompanyId;
        
        await softDeleteParty(id, companyId);
        
        // Invalidate caches
        clearCache("supplier", companyId);
        clearCache("usage", companyId);
        clearCache("dashboard", companyId);
        
        res.status(200).json({
            success: true,
            message: "Supplier moved to Recycle Bin"
        });
    } catch (error) {
        next(error);
    }
}