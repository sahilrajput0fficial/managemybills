import { useSelector } from 'react-redux';
import { PLAN_LEVELS, SUBSCRIPTION_PLANS, hasFeaturePermission } from '../constants/plans';

/**
 * usePlan — React hook for subscription-based access control.
 * 
 * Reads the user's plan from Redux auth state and exposes helpers for:
 *   - Checking feature access  → hasFeature('inventory_management')
 *   - Reading plan limits      → getLimit('invoices_total')
 *   - Usage-aware limit check  → isUnderLimit('invoices_total', currentCount)
 * 
 * @returns {{ userPlan: object|null, planLevel: number, hasFeature: Function, getLimit: Function, isUnderLimit: Function, isPro: boolean }}
 */
const usePlan = () => {
    const { user } = useSelector(state => state.auth);

    const planLevel = Number(user?.plan) || PLAN_LEVELS.FREE;
    const userPlan = SUBSCRIPTION_PLANS[planLevel] ?? SUBSCRIPTION_PLANS[PLAN_LEVELS.FREE];
    const isPro = planLevel >= PLAN_LEVELS.PRO;

    /**
     * Returns true if the current user's plan includes the given feature key.
     * @param {string} featureKey - e.g. 'inventory_management' from FEATURE_KEYS
     */
    const hasFeature = (featureKey) => {
        return hasFeaturePermission(planLevel, featureKey);
    };

    /**
     * Returns the plan's total limit for an entity, or -1 for unlimited.
     * @param {string} limitKey - e.g. 'invoices_total'
     */
    const getLimit = (limitKey) => {
        return userPlan?.limits?.[limitKey] ?? -1;
    };

    /**
     * Returns true if the current usage is under the plan limit.
     * Always returns true for Pro (unlimited = -1).
     * @param {string} limitKey    - e.g. 'invoices_total'
     * @param {number} currentUsage - current record count
     */
    const isUnderLimit = (limitKey, currentUsage) => {
        const limit = getLimit(limitKey);
        return limit === -1 || currentUsage < limit;
    };

    return {
        planLevel,
        userPlan,
        isPro,
        hasFeature,
        getLimit,
        isUnderLimit,
    };
};

export default usePlan;
