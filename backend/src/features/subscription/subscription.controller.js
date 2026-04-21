import pool from "../../config/db.js";
import { PLANS, PLAN_LEVELS, getLimit } from "../../config/plans.js";

/**
 * GET /api/v1/subscription/plans
 * 
 * Public-facing plan catalog. The frontend fetches this once on startup
 * and stores it in Redux so UI gating always reflects the backend definition.
 * No auth required (plan names and features are public info).
 */
export const getPlans = (req, res) => {
    try {
        const publicPlans = Object.values(PLANS).map(plan => ({
            id: plan.id,
            key: plan.key,
            name: plan.name,
            priceMonthly: plan.priceMonthly,
            limits: plan.limits,
            features: plan.features, // Array of feature key strings
        }));

        return res.json({
            success: true,
            plans: publicPlans,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load plans.' });
    }
};

/**
 * GET /api/v1/subscription/usage
 * 
 * Returns the current user's plan and their usage counts vs. plan limits.
 * Requires authentication and a valid x-company-id header.
 */
export const getSubscriptionUsage = async (req, res, next) => {
    try {
        const { id: userId, plan: userPlan = PLAN_LEVELS.FREE } = req.user;
        const companyId = req.headers['x-company-id'];

        if (!companyId) {
            return res.status(400).json({ success: false, message: "x-company-id header is required." });
        }

        // Entities to track usage for
        const entities = ['invoices', 'customers', 'suppliers'];
        const usage = {};

        for (const entity of entities) {
            const { rows } = await pool.query(
                `SELECT COUNT(*) FROM ${entity} WHERE company_id = $1`,
                [companyId]
            );
            const used = parseInt(rows[0].count, 10);
            const limit = getLimit(userPlan, `${entity}_total`);

            usage[entity] = {
                used,
                limit,
                unlimited: limit === -1,
                percentUsed: limit === -1 ? 0 : Math.round((used / limit) * 100),
            };
        }

        const planDef = PLANS[userPlan] ?? PLANS[PLAN_LEVELS.FREE];

        return res.json({
            success: true,
            plan: {
                id: planDef.id,
                key: planDef.key,
                name: planDef.name,
            },
            usage,
        });
    } catch (error) {
        next(error);
    }
};
