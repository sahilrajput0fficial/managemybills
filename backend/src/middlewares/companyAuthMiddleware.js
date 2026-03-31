import pool from "../config/db.js";

/**
 * Middleware to verify if the authenticated user has access to the requested company.
 * It checks the 'companies' table to see if the user_fk matches req.user.id.
 */
const companyAuthMiddleware = async (req, res, next) => {
    try {
        // 1. Extract companyId from various possible locations
        const companyId = req.params?.companyId || req.params?.id || req.params?.company_id || req.body?.company_id || req.body?.companyId || req.query?.companyId || req.headers?.['company-id'];
        console.log(companyId);
        if (!companyId) {
            // If No companyId is provided, we might be in a route that doesn't need it (like creating a new company)
            // or it's a generic request. If the route is protected by this middleware, we expect a companyId.
            return next();
        }

        // 2. Validate UUID format before querying (optional but good practice)
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(companyId)) {
            const error = new Error("Invalid Company ID format.");
            error.statusCode = 400;
            throw error;

        }

        // 3. Check if the user is the owner of this company
        // In the future, this can be expanded to check a 'staff' or 'permissions' table for team access.
        const query = `SELECT id FROM companies WHERE id = $1 AND user_fk = $2`;
        const result = await pool.query(query, [companyId, req.user.id]);

        if (result.rows.length === 0) {
            const error = new Error("Access denied. You do not have permission to access this company.");
            error.statusCode = 403;
            throw error;
        }

        // 4. Attach the verified companyId to the request for use in controllers
        req.currentCompanyId = companyId;
        next();
    } catch (error) {
        next(error);
    }
};

export default companyAuthMiddleware;
