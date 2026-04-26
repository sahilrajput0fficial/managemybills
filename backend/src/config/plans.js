/**
 * Canonical Subscription Plan Definitions — SINGLE SOURCE OF TRUTH
 * 
 * These are the authoritative plan definitions used by the backend.
 * The frontend fetches this data via GET /api/v1/subscription/plans
 * and must NOT duplicate this logic.
 * 
 * Plan Levels:
 *   0 → Free
 *   1 → Pro
 */

export const PLAN_LEVELS = {
    FREE: 0,
    PRO: 1,
};

export const PLANS = {
    [PLAN_LEVELS.FREE]: {
        id: PLAN_LEVELS.FREE,
        key: 'free',
        name: 'Free',
        priceMonthly: 0,
        /**
         * -1 means unlimited.
         * Keys must follow the pattern: `${entityName}_total`
         * so getLimit('invoices_total') works correctly.
         */
        limits: {
            invoices_total: 50,
            customers_total: 100,
            suppliers_total: 100,
            items_total: 200
        },
        /**
         * Feature keys must be lowercase strings matching FEATURE_KEYS
         * in the frontend src/constants/plans.js exactly.
         */
        features: [
            'basic_invoicing',
            'customer_management',
            'supplier_management',
            'basic_reports',
        ],
    },

    [PLAN_LEVELS.PRO]: {
        id: PLAN_LEVELS.PRO,
        key: 'pro',
        name: 'Pro',
        priceMonthly: 499,
        limits: {
            invoices_total: -1,
            customers_total: -1,
            suppliers_total: -1,
        },
        features: [
            'basic_invoicing',
            'customer_management',
            'supplier_management',
            'basic_reports',
            'inventory_management',
            'data_export_import',
            'staff_management',
            'advanced_analytics',
            'audit_logs',
            'recycle_bin',
            'backup_restore',
        ],
    },
};

/**
 * Check if a plan level has access to a specific feature.
 * Uses allow-list: a feature is accessible only if it appears in plan.features.
 * 
 * @param {number} planLevel - PLAN_LEVELS.FREE or PLAN_LEVELS.PRO
 * @param {string} feature   - Feature key string e.g. 'inventory_management'
 * @returns {boolean}
 */
export const hasFeatureAccess = (planLevel, feature) => {
    const plan = PLANS[planLevel] ?? PLANS[PLAN_LEVELS.FREE];
    return plan.features.includes(feature);
};

/**
 * Get the total limit for an entity on a given plan.
 * Returns -1 for unlimited.
 * 
 * @param {number} planLevel - PLAN_LEVELS enum value
 * @param {string} limitKey  - e.g. 'invoices_total', 'customers_total'
 * @returns {number}
 */
export const getLimit = (planLevel, limitKey) => {
    const plan = PLANS[planLevel] ?? PLANS[PLAN_LEVELS.FREE];
    const limit = plan.limits[limitKey];
    return limit === undefined ? -1 : limit;
};
