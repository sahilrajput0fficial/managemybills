import pool from "../config/db.js";
import { hasFeatureAccess, getLimit, PLAN_LEVELS } from "../config/plans.js";

/**
 * Middleware to check if the authenticated user's plan has access to a specific feature.
 * 
 * Usage:
 *   router.use("/inventory", authMiddleware, companyAuthMiddleware, requireFeature('inventory_management'), inventoryRouter);
 * 
 * @param {string} feature - Feature key string matching PLANS[n].features array (e.g. 'inventory_management')
 */
export const requireFeature = (feature) => {
    return (req, res, next) => {
        // req.user.plan is set by authMiddleware — no extra DB call needed
        const userPlan = req.user?.plan ?? PLAN_LEVELS.FREE;

        if (!hasFeatureAccess(userPlan, feature)) {
            return res.status(403).json({
                success: false,
                code: 'PLAN_RESTRICTION',
                message: `The '${feature}' feature requires a Pro plan. Upgrade to unlock.`,
                requiredPlan: 'pro',
                currentPlan: userPlan === PLAN_LEVELS.PRO ? 'pro' : 'free',
            });
        }

        next();
    };
};

/**
 * Middleware to check if the user is under the total entity limit for their plan.
 * Only applies to CREATE operations (POST). Safe table whitelist prevents SQL injection.
 * 
 * Usage:
 *   router.post("/create", requireUnderLimit('customers'), createCustomerController);
 * 
 * @param {string} entity - Entity name, must match a key in ENTITY_TABLE_MAP
 */

// Strict whitelist — only these entity names are accepted. No dynamic fallback.
const ENTITY_TABLE_MAP = {
    invoices: 'invoices',
    customers: 'customers',
    suppliers: 'suppliers',
    items: 'items',
    
};

export const requireUnderLimit = (entity) => {
    return async (req, res, next) => {
        // Validate entity is whitelisted — prevents SQL injection
        const tableName = ENTITY_TABLE_MAP[entity];
        if (!tableName) {
            // Unknown entity: fail safe (do not allow)
            const err = new Error(`Unknown entity '${entity}' for limit check.`);
            err.statusCode = 500;
            return next(err);
        }

        // req.user.plan is already set by authMiddleware
        const userPlan = req.user?.plan ?? PLAN_LEVELS.FREE;
        const limitKey = `${entity}_total`;
        const limit = getLimit(userPlan, limitKey);

        // -1 means unlimited (Pro plan) — skip counting entirely
        if (limit === -1) {
            return next();
        }

        // Company ID is required for multi-tenant isolation
        const companyId =
            req.headers['x-company-id'] ||
            req.query.companyId ||
            req.body.company_id ||
            req.body.companyId;

        if (!companyId) {
            return res.status(400).json({
                success: false,
                message: "Company ID is required. Pass it via the x-company-id header.",
            });
        }

        try {
            // Count ALL records for this company (total, not monthly)
            const { rows } = await pool.query(
                `SELECT COUNT(*) FROM ${tableName} WHERE company_id = $1`,
                [companyId]
            );

            const currentCount = parseInt(rows[0].count, 10);

            if (currentCount >= limit) {
                return res.status(403).json({
                    success: false,
                    code: 'LIMIT_EXCEEDED',
                    message: `You have reached the ${limit} ${entity} limit on the Free plan. Upgrade to Pro for unlimited ${entity}.`,
                    currentUsage: currentCount,
                    limit,
                    requiredPlan: 'pro',
                });
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * @deprecated Use requireFeature instead.
 * Kept for backwards compatibility with any code still importing checkFeatureAccess.
 */
export const checkFeatureAccess = requireFeature;

/**
 * @deprecated Use requireUnderLimit instead.
 * Kept for backwards compatibility with customer.routes.js and supplier.routes.js
 * which already import checkDataLimit.
 */
export const checkDataLimit = requireUnderLimit;
