import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { PLAN_LEVELS } from '../constants/plans';

/**
 * SubscriptionGuard — Route-level protection component.
 * 
 * Redirects users who do not meet the required plan level to /billing-plan
 * with context about which feature they tried to access.
 * 
 * Use in App.jsx to protect entire route trees:
 *   <Route path="/inventory/items"
 *     element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryItems /></SubscriptionGuard>}
 *   />
 * 
 * @param {number}          props.requiredPlan - Minimum PLAN_LEVELS value required
 * @param {React.ReactNode} props.children     - The protected page component
 */
const SubscriptionGuard = ({ children, requiredPlan = PLAN_LEVELS.FREE }) => {
    const { user, loading } = useSelector(state => state.auth);
    const location = useLocation();

    // While auth is loading, show a minimal spinner instead of flashing a redirect
    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen w-full bg-white dark:bg-slate-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-slate-400 dark:text-slate-500">Checking subscription...</p>
                </div>
            </div>
        );
    }

    // If no user at all, redirect to login
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const userPlan = Number(user.plan) || PLAN_LEVELS.FREE;

    // If user's plan is below the required level, redirect to billing page
    // Pass the attempted path and the required plan so BillingPlan can show context
    if (userPlan < requiredPlan) {
        return (
            <Navigate
                to="/billing-plan"
                state={{
                    from: location,
                    restricted: true,
                    requiredPlan,
                    message: `This section requires a Pro subscription. Upgrade to unlock full access.`,
                }}
                replace
            />
        );
    }

    return children;
};

export default SubscriptionGuard;
