/**
 * Frontend Subscription Plan Constants
 * 
 * IMPORTANT: This file mirrors the backend's canonical plan definition.
 * Feature keys here MUST EXACTLY MATCH the backend's backend/src/config/plans.js
 * features array strings. Do not add features that don't exist in the backend.
 * 
 * The hasFeaturePermission function uses an ALLOW-LIST strategy (same as backend)
 * to avoid silent bugs when adding new features.
 */

export const PLAN_LEVELS = {
    FREE: 0,
    PRO: 1,
};

/**
 * Canonical string keys for feature flags.
 * Used by FeatureGate, SubscriptionGuard, and usePlan hook.
 * Strings exactly match backend/src/config/plans.js → PLANS[n].features
 */
export const FEATURE_KEYS = {
    // Free plan features (available to everyone)
    BASIC_INVOICING:     'basic_invoicing',
    CUSTOMER_MANAGEMENT: 'customer_management',
    SUPPLIER_MANAGEMENT: 'supplier_management',
    BASIC_REPORTS:       'basic_reports',

    // Pro plan features (gated)
    INVENTORY_MANAGEMENT: 'inventory_management',
    DATA_EXPORT_IMPORT:   'data_export_import',
    STAFF_MANAGEMENT:     'staff_management',
    ADVANCED_ANALYTICS:   'advanced_analytics',
    AUDIT_LOGS:           'audit_logs',
    RECYCLE_BIN:          'recycle_bin',
    BACKUP_RESTORE:       'backup_restore',
};

/**
 * Static plan catalog used for UI rendering (names, descriptions, limits).
 * This is kept in sync with the backend config. The app also fetches a live
 * copy from GET /api/v1/subscription/plans at startup.
 */
export const SUBSCRIPTION_PLANS = {
    [PLAN_LEVELS.FREE]: {
        id: PLAN_LEVELS.FREE,
        key: 'free',
        name: 'Free',
        priceMonthly: 0,
        limits: {
            invoices_total: 50,
            customers_total: 100,
            suppliers_total: 100,
        },
        features: [
            FEATURE_KEYS.BASIC_INVOICING,
            FEATURE_KEYS.CUSTOMER_MANAGEMENT,
            FEATURE_KEYS.SUPPLIER_MANAGEMENT,
            FEATURE_KEYS.BASIC_REPORTS,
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
            FEATURE_KEYS.BASIC_INVOICING,
            FEATURE_KEYS.CUSTOMER_MANAGEMENT,
            FEATURE_KEYS.SUPPLIER_MANAGEMENT,
            FEATURE_KEYS.BASIC_REPORTS,
            FEATURE_KEYS.INVENTORY_MANAGEMENT,
            FEATURE_KEYS.DATA_EXPORT_IMPORT,
            FEATURE_KEYS.STAFF_MANAGEMENT,
            FEATURE_KEYS.ADVANCED_ANALYTICS,
            FEATURE_KEYS.AUDIT_LOGS,
            FEATURE_KEYS.RECYCLE_BIN,
            FEATURE_KEYS.BACKUP_RESTORE,
        ],
    },
};

/**
 * Check if a plan level allows access to a specific feature.
 * Uses an ALLOW-LIST: a feature is accessible only if it appears in plan.features.
 * This matches the backend logic exactly (deny by default, allow named features).
 * 
 * @param {number} userPlan - PLAN_LEVELS value from Redux auth state
 * @param {string} feature  - FEATURE_KEYS value (e.g. 'inventory_management')
 * @returns {boolean}
 */
export const hasFeaturePermission = (userPlan, feature) => {
    const plan = SUBSCRIPTION_PLANS[userPlan] ?? SUBSCRIPTION_PLANS[PLAN_LEVELS.FREE];
    return plan.features.includes(feature);
};
