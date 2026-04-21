import React, { isValidElement, cloneElement } from 'react';
import { useNavigate } from 'react-router-dom';
import usePlan from '../hooks/usePlan';

/**
 * FeatureGate — Conditionally renders or modifies UI based on the user's subscription plan.
 *
 * Modes:
 *   mode="hide"  (default) — hides children entirely if user lacks access.
 *                            Shows `fallback` content if provided.
 *   mode="lock"            — renders children visually disabled. Clicking any
 *                            child navigates to /billing-plan with upgrade context.
 *                            Use this for buttons/actions that should be discoverable
 *                            but blocked (better UX + upsell opportunity).
 *
 * Usage:
 *   // Hide completely (e.g. menu items that shouldn't exist for free users)
 *   <FeatureGate feature={FEATURE_KEYS.ADVANCED_ANALYTICS}>
 *     <NavLink to="/reports/analytics">Analytics</NavLink>
 *   </FeatureGate>
 *
 *   // Lock with upsell (e.g. export buttons)
 *   <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
 *     <Button>Export PDF</Button>
 *     <Button>Export CSV</Button>
 *   </FeatureGate>
 *
 * @param {string}          props.feature   - Feature key from FEATURE_KEYS constant
 * @param {React.ReactNode} props.children  - UI to protect
 * @param {React.ReactNode} [props.fallback]- UI to show instead (hide mode only)
 * @param {'hide'|'lock'}   [props.mode]    - Behaviour when access is denied. Default: 'hide'
 */
const FeatureGate = ({
    feature,
    children,
    fallback = null,
    mode = 'hide',
}) => {
    const { hasFeature } = usePlan();
    const navigate = useNavigate();

    // If user has access, render children as-is
    if (hasFeature(feature)) {
        return <>{children}</>;
    }

    // ── ACCESS DENIED ────────────────────────────────────────────────────────

    // HIDE mode: remove the element entirely, show fallback if provided
    if (mode === 'hide') {
        return <>{fallback}</>;
    }

    // LOCK mode: render children visually disabled, intercept clicks to show
    // an upgrade prompt. This makes Pro features discoverable (good for upsell)
    // without letting users actually use them.
    if (mode === 'lock') {
        const handleLockedClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            navigate('/billing-plan', {
                state: {
                    restricted: true,
                    feature,
                    from: window.location.pathname,
                },
            });
        };

        return React.Children.map(children, child => {
            if (!isValidElement(child)) return child;

            return cloneElement(child, {
                disabled: true,
                title: 'Upgrade to Pro to unlock this feature',
                onClick: handleLockedClick,
                style: {
                    ...child.props.style,
                    opacity: 0.5,
                    cursor: 'not-allowed',
                    pointerEvents: 'auto', // allow click even though disabled
                },
            });
        });
    }

    // Fallback safety net
    return <>{fallback}</>;
};

export default FeatureGate;
