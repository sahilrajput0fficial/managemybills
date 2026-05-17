import { 
    addCategory, getCategories, addBrand, getBrands, 
    addUnit, getUnits, addModel, getModels, 
    addItem, getItems, softDeleteItem 
} from "./items.services.js";
import { clearCache } from "../../middlewares/cache.js";

export const addItemController = async (req, res, next) => {
    try {
        const itemData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const result = await addItem(itemData);

        // Invalidate caches
        clearCache("/api/v1/items/get", req.currentCompanyId);
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);
        clearCache("inventory", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Item added successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}

export const getItemsController = async (req, res, next) => {
    try {
        const company_id = req.currentCompanyId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';

        const result = await getItems(company_id, page, limit, search);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

export const softDeleteItemController = async (req, res, next) => {
    try {
        const { id } = req.params;
        await softDeleteItem(id, req.currentCompanyId, req.user.id);

        // Invalidate caches
        clearCache("/api/v1/items/get", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);
        clearCache("inventory", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Item moved to recycle bin"
        });
    } catch (error) {
        next(error);
    }
}

export const addCategoryController = async (req, res, next) => {
    try {
        const result = await addCategory({
            ...req.body,
            company_id: req.currentCompanyId
        });

        // Invalidate caches
        clearCache("/api/v1/items/category/get", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Category added successfully",
            data: result
        });
    }
    catch (error) {
        next(error);
    }
}

export const getCategoriesController = async (req, res, next) => {
    try {
        const company_id = req.currentCompanyId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';

        const result = await getCategories(company_id, page, limit, search);
        res.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
}


export const addBrandController = async (req, res, next) => {
    try {
        const result = await addBrand({
            ...req.body,
            company_id: req.currentCompanyId
        });

        // Invalidate caches
        clearCache("/api/v1/items/brand/get", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Brand added successfully",
            data: result
        });
    }
    catch (error) {
        next(error);
    }
}

export const getBrandsController = async (req, res, next) => {
    try {
        const company_id = req.currentCompanyId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';

        const result = await getBrands(company_id, page, limit, search);
        res.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
}

export const addUnitController = async (req, res, next) => {
    try {
        const result = await addUnit({
            ...req.body,
            company_id: req.currentCompanyId
        });

        // Invalidate caches
        clearCache("/api/v1/items/unit/get", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Unit added successfully",
            data: result
        });
    }
    catch (error) {
        next(error);
    }
}

export const getUnitsController = async (req, res, next) => {
    try {
        const company_id = req.currentCompanyId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';

        const result = await getUnits(company_id, page, limit, search);
        res.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
}

export const addModelController = async (req, res, next) => {
    try {
        const result = await addModel({
            ...req.body,
            company_id: req.currentCompanyId
        });

        // Invalidate caches
        clearCache("/api/v1/items/model/get", req.currentCompanyId);

        res.status(200).json({
            success: true,
            message: "Model added successfully",
            data: result
        });
    }
    catch (error) {
        next(error);
    }
}

export const getModelsController = async (req, res, next) => {
    try {
        const company_id = req.currentCompanyId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';

        const result = await getModels(company_id, page, limit, search);
        res.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
}