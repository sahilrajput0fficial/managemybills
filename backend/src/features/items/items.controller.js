import { addCategory, getCategories } from "./items.services.js";

export const addCategoryController = async (req, res, next) => {
    try {
        const result = await addCategory(req.body);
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
        const { company_id } = req.params;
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