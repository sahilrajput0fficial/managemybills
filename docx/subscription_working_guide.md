# Subscription System — Full Technical Report

This document describes every file that makes up the subscription and feature-locking system in **the-gst-biller**, what the code does, and how all the pieces connect.

---

## Architecture Overview

```
User Request
     │
     ▼
authMiddleware          ← verifies JWT, fetches plan ONCE, attaches req.user.plan
     │
     ▼
companyAuthMiddleware   ← validates x-company-id header
     │
     ├──▶  requireFeature('inventory_management')   ← blocks PRO-only route groups
     │
     ├──▶  requireUnderLimit('invoices')             ← blocks CREATE when limit hit
     │
     ▼
Route Handler / Controller
```

On the frontend:

```
Redux auth state (user.plan)
     │
     ▼
usePlan() hook          ← hasFeature(), getLimit(), isUnderLimit()
     │
     ├──▶  FeatureGate mode="hide"     ← removes element from DOM entirely
     ├──▶  FeatureGate mode="lock"     ← grays out, click → /billing-plan
     └──▶  SubscriptionGuard           ← route-level redirect for Pro pages
```

---

## 1. Plan Definitions — The Single Source of Truth

### `backend/src/config/plans.js`

**What it does:** Defines every plan in the system. Both the middleware and the controller import from here. Nothing hardcodes plan logic outside of this file.

```js
export const PLAN_LEVELS = {
    FREE: 0,
    PRO: 1,
};

export const PLANS = {
    [PLAN_LEVELS.FREE]: {
        id: 0,
        key: 'free',
        name: 'Free',
        priceMonthly: 0,
        limits: {
            invoices_total: 50,
            customers_total: 100,
            suppliers_total: 100,
        },
        features: [
            'basic_invoicing',
            'customer_management',
            'supplier_management',
            'basic_reports',
        ],
    },
    [PLAN_LEVELS.PRO]: {
        id: 1,
        key: 'pro',
        name: 'Pro',
        priceMonthly: 499,
        limits: {
            invoices_total: -1,   // -1 = unlimited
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

// Allow-list check: feature must exist in plan.features array
export const hasFeatureAccess = (planLevel, feature) => {
    const plan = PLANS[planLevel] ?? PLANS[PLAN_LEVELS.FREE];
    return plan.features.includes(feature);
};

// Returns limit for an entity, -1 means unlimited
export const getLimit = (planLevel, limitKey) => {
    const plan = PLANS[planLevel] ?? PLANS[PLAN_LEVELS.FREE];
    const limit = plan.limits[limitKey];
    return limit === undefined ? -1 : limit;
};
```

**Key design decisions:**
- Feature access is an **allow-list** (deny by default, allow only named features). This means adding a new Pro feature cannot accidentally be left open — it starts blocked.
- Limits use `-1` for unlimited so a single `if (limit === -1)` skip-check works everywhere.
- `planLevel` is just a number (0 or 1) — easy to store in the `users` database table.

---

## 2. Auth Middleware — Single DB Query Per Request

### `backend/src/middlewares/authMiddleware.js`

**What it does:** Verifies the session JWT via Supabase, then fetches the user's plan from the `users` table — **once**. Attaches both to `req.user` so everything downstream can read `req.user.plan` without hitting the DB again.

```js
import { createClient } from "@supabase/supabase-js";
import pool from "../config/db.js";
import { PLAN_LEVELS } from "../config/plans.js";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const authMiddleware = async (req, res, next) => {
    // 1. Extract token from cookie or Authorization header
    let token = req.cookies?.access_token;
    if (!token) {
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith("Bearer ")) token = authHeader.split(" ")[1];
    }
    if (!token) throw Object.assign(new Error("No token"), { statusCode: 401 });

    // 2. Verify with Supabase
    let { data: { user }, error } = await supabase.auth.getUser(token);

    // 3. If expired, try refresh token from cookie
    if (error || !user) {
        const refreshToken = req.cookies?.refresh_token;
        if (refreshToken) {
            const { data: refreshData } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
            if (refreshData?.session) {
                user = refreshData.session.user;
                // Re-set cookies with new tokens...
            }
        }
    }

    // 4. Fetch plan from DB — ONE query, shared across all middleware
    let userPlan = PLAN_LEVELS.FREE;
    const { rows } = await pool.query("SELECT plan FROM users WHERE id = $1", [user.id]);
    userPlan = rows[0]?.plan ?? PLAN_LEVELS.FREE;

    // 5. Attach to request — available to all downstream handlers
    req.user = {
        id: user.id,
        email: user.email,
        email_confirmed_at: user.email_confirmed_at,
        plan: Number(userPlan),
    };

    next();
};
```

**Why this matters:** Before this change, each subscription middleware call did its own `SELECT plan FROM users` — an N+1 problem. Now it's one query per request, regardless of how many middleware layers the request passes through.

---

## 3. Subscription Middleware — The Enforcement Layer

### `backend/src/middlewares/subscriptionMiddleware.js`

**What it does:** Two separate middleware factories that enforce plan rules on API routes.

### `requireFeature(feature)` — Feature Flag Enforcement

```js
export const requireFeature = (feature) => {
    return (req, res, next) => {
        const userPlan = req.user?.plan ?? PLAN_LEVELS.FREE;

        if (!hasFeatureAccess(userPlan, feature)) {
            return res.status(403).json({
                success: false,
                code: 'PLAN_RESTRICTION',
                message: `The '${feature}' feature requires a Pro plan.`,
                requiredPlan: 'pro',
                currentPlan: userPlan === PLAN_LEVELS.PRO ? 'pro' : 'free',
            });
        }

        next();
    };
};
```

**Reads:** `req.user.plan` (set by authMiddleware, no DB call)  
**Returns 403** with a structured JSON response if the user's plan doesn't include the feature.

### `requireUnderLimit(entity)` — Usage Limit Enforcement

```js
// Strict whitelist — prevents SQL injection via dynamic table names
const ENTITY_TABLE_MAP = {
    invoices: 'invoices',
    customers: 'customers',
    suppliers: 'suppliers',
};

export const requireUnderLimit = (entity) => {
    return async (req, res, next) => {
        const tableName = ENTITY_TABLE_MAP[entity];
        if (!tableName) return next(new Error(`Unknown entity '${entity}'`)); // fail safe

        const userPlan = req.user?.plan ?? PLAN_LEVELS.FREE;
        const limit = getLimit(userPlan, `${entity}_total`);

        if (limit === -1) return next(); // Pro = unlimited, skip counting

        const companyId = req.headers['x-company-id'] || req.body.company_id;

        const { rows } = await pool.query(
            `SELECT COUNT(*) FROM ${tableName} WHERE company_id = $1`,
            [companyId]
        );
        const currentCount = parseInt(rows[0].count, 10);

        if (currentCount >= limit) {
            return res.status(403).json({
                success: false,
                code: 'LIMIT_EXCEEDED',
                message: `You've reached the ${limit} ${entity} limit. Upgrade to Pro for unlimited.`,
                currentUsage: currentCount,
                limit,
            });
        }

        next();
    };
};
```

**Fixed security issue:** The old version interpolated the table name directly from user input (`SELECT COUNT(*) FROM ${entity}`). The new version uses `ENTITY_TABLE_MAP` — only `invoices`, `customers`, and `suppliers` are ever accepted. Any other string causes a 500 error rather than executing arbitrary SQL.

---

## 4. Route Registration — Where Middleware Is Applied

### `backend/src/routes/index.js` (key excerpt)

```js
// Plan-gated route groups
router.use("/inventory",
    authMiddleware,
    companyAuthMiddleware,
    requireFeature('inventory_management'),  // ← PRO-only at route level
    inventoryRouter
);

// Standard protected routes (limit enforcement is on the POST handler inside)
router.use("/customer",    authMiddleware, companyAuthMiddleware, customerRouter);
router.use("/supplier",    authMiddleware, companyAuthMiddleware, supplierRouter);
router.use("/invoices",    authMiddleware, companyAuthMiddleware, invoiceRoutes);
```

**Individual POST handlers (inside each router):**
```js
// customer.routes.js
router.post("/create", requireUnderLimit('customers'), createCustomerController);

// supplier.routes.js
router.post("/create", requireUnderLimit('suppliers'), createSupplierController);

// invoices.routes.js
router.post('/', requireUnderLimit('invoices'), invoiceController.addInvoiceController);
```

**The key property:** Even if someone bypasses the frontend completely and sends a raw `POST /api/v1/inventory/items` with a valid JWT, they get a `403 PLAN_RESTRICTION` response if they're on the Free plan. The backend is the authoritative enforcement layer.

---

## 5. Subscription Controller & Routes — The Plan API

### `backend/src/features/subscription/subscription.controller.js`

```js
// GET /api/v1/subscription/plans — Public (no auth needed)
// Frontend fetches this once at startup to know what features each plan has
export const getPlans = (req, res) => {
    const publicPlans = Object.values(PLANS).map(plan => ({
        id: plan.id,
        key: plan.key,
        name: plan.name,
        priceMonthly: plan.priceMonthly,
        limits: plan.limits,
        features: plan.features,
    }));
    return res.json({ success: true, plans: publicPlans });
};

// GET /api/v1/subscription/usage — Protected
// Returns current user's usage vs. their plan limits
export const getSubscriptionUsage = async (req, res, next) => {
    const { plan: userPlan = PLAN_LEVELS.FREE } = req.user;
    const companyId = req.headers['x-company-id'];

    const entities = ['invoices', 'customers', 'suppliers'];
    const usage = {};

    for (const entity of entities) {
        const { rows } = await pool.query(
            `SELECT COUNT(*) FROM ${entity} WHERE company_id = $1`, [companyId]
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
    return res.json({ success: true, plan: { id: planDef.id, key: planDef.key, name: planDef.name }, usage });
};
```

### `backend/src/features/subscription/subscription.routes.js`

```js
router.get("/plans", getPlans);          // Public — no auth
router.get("/usage", getSubscriptionUsage); // Protected via authMiddleware in index.js
```

---

## 6. Frontend — Plan Constants (Mirror of Backend)

### `src/constants/plans.js`

**What it does:** Frontend copy of the plan definitions. Feature key strings **exactly match** the backend's `PLANS[n].features` array. The `hasFeaturePermission()` function uses the same allow-list logic.

```js
export const PLAN_LEVELS = { FREE: 0, PRO: 1 };

export const FEATURE_KEYS = {
    BASIC_INVOICING:      'basic_invoicing',
    CUSTOMER_MANAGEMENT:  'customer_management',
    SUPPLIER_MANAGEMENT:  'supplier_management',
    BASIC_REPORTS:        'basic_reports',
    INVENTORY_MANAGEMENT: 'inventory_management',  // Pro only
    DATA_EXPORT_IMPORT:   'data_export_import',    // Pro only
    STAFF_MANAGEMENT:     'staff_management',      // Pro only
    ADVANCED_ANALYTICS:   'advanced_analytics',    // Pro only
    AUDIT_LOGS:           'audit_logs',            // Pro only
    RECYCLE_BIN:          'recycle_bin',           // Pro only
    BACKUP_RESTORE:       'backup_restore',         // Pro only
};

export const hasFeaturePermission = (userPlan, feature) => {
    const plan = SUBSCRIPTION_PLANS[userPlan] ?? SUBSCRIPTION_PLANS[PLAN_LEVELS.FREE];
    return plan.features.includes(feature);   // same allow-list as backend
};
```

---

## 7. `usePlan` Hook — Centralized Frontend Access Control

### `src/hooks/usePlan.js`

**What it does:** A React hook that reads `user.plan` from Redux and exposes three helper functions. Any component that needs to check plan access should use this hook instead of reading Redux directly.

```js
import { useSelector } from 'react-redux';
import { PLAN_LEVELS, SUBSCRIPTION_PLANS, hasFeaturePermission } from '../constants/plans';

const usePlan = () => {
    const { user } = useSelector(state => state.auth);
    const planLevel = Number(user?.plan) || PLAN_LEVELS.FREE;
    const userPlan = SUBSCRIPTION_PLANS[planLevel] ?? SUBSCRIPTION_PLANS[PLAN_LEVELS.FREE];
    const isPro = planLevel >= PLAN_LEVELS.PRO;

    const hasFeature = (featureKey) => hasFeaturePermission(planLevel, featureKey);

    const getLimit = (limitKey) => userPlan?.limits?.[limitKey] ?? -1;

    const isUnderLimit = (limitKey, currentUsage) => {
        const limit = getLimit(limitKey);
        return limit === -1 || currentUsage < limit; // -1 = Pro/unlimited
    };

    return { planLevel, userPlan, isPro, hasFeature, getLimit, isUnderLimit };
};
```

**Usage example in a component:**
```js
const { hasFeature, isUnderLimit } = usePlan();

if (!hasFeature(FEATURE_KEYS.INVENTORY_MANAGEMENT)) { /* show upgrade prompt */ }
if (!isUnderLimit('invoices_total', currentInvoiceCount)) { /* show limit warning */ }
```

---

## 8. `FeatureGate` Component — UI-Level Gating

### `src/components/FeatureGate.jsx`

**What it does:** A wrapper component with two modes of blocking access.

```jsx
const FeatureGate = ({ feature, children, fallback = null, mode = 'hide' }) => {
    const { hasFeature } = usePlan();
    const navigate = useNavigate();

    // User has access → render as-is
    if (hasFeature(feature)) return <>{children}</>;

    // ACCESS DENIED:

    // HIDE mode → element disappears entirely (for menu items, nav links)
    if (mode === 'hide') return <>{fallback}</>;

    // LOCK mode → element is visible but disabled; click redirects to /billing-plan
    if (mode === 'lock') {
        const handleLockedClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            navigate('/billing-plan', {
                state: { restricted: true, feature, from: window.location.pathname }
            });
        };

        return React.Children.map(children, child => {
            if (!isValidElement(child)) return child;
            return cloneElement(child, {
                disabled: true,
                title: 'Upgrade to Pro to unlock this feature',
                onClick: handleLockedClick,
                style: { ...child.props.style, opacity: 0.5, cursor: 'not-allowed' },
            });
        });
    }
};
```

**How it's used:**

```jsx
// Sidebar nav — link disappears for Free users
<FeatureGate feature={FEATURE_KEYS.INVENTORY_MANAGEMENT}>
    <NavLink to="/inventory">Inventory</NavLink>
</FeatureGate>

// Export button — visible but grayed out; click opens billing page
<FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
    <Button>Export PDF</Button>
</FeatureGate>

// With fallback — shows a "Pro" badge where the item would be
<FeatureGate feature={FEATURE_KEYS.ADVANCED_ANALYTICS} fallback={<ProBadge />}>
    <AnalyticsChart />
</FeatureGate>
```

---

## 9. `BulkActionBar` — Dynamic Per-Action Gating

### `src/components/ui/BulkActionBar.jsx`

**What it does:** Floating action bar for bulk operations. Each action can optionally declare a `feature` key. Actions without a feature key are always available.

```jsx
const BulkActionBar = ({ selectedCount, onClear, actions }) => {
    if (selectedCount === 0) return null;

    return (
        <div className="fixed bottom-8 ...">
            {actions.map((action, index) => {
                const button = (
                    <Button key={index} onClick={action.onClick}>
                        {action.label}
                    </Button>
                );

                // If action has a feature key → wrap in FeatureGate lock mode
                // If no feature key → render freely (unprotected action)
                if (action.feature) {
                    return (
                        <FeatureGate key={index} feature={action.feature} mode="lock">
                            {button}
                        </FeatureGate>
                    );
                }

                return button;
            })}
        </div>
    );
};
```

**How actions declare gating:**
```js
// In InventoryItems.jsx:
const bulkActions = [
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: handleDelete },
    // ↑ no feature → always accessible

    { label: 'Export Selected', icon: 'download', feature: FEATURE_KEYS.DATA_EXPORT_IMPORT, onClick: handleExport },
    // ↑ feature set → Free users see grayed button, click goes to /billing-plan
];
```

**Fixed bug:** Previously, no feature key was passed to BulkActionBar. FeatureGate received `feature={undefined}`, which caused `hasFeaturePermission(plan, undefined)` to return `false` — making ALL bulk actions invisible even for Pro users.

---

## 10. `SubscriptionGuard` — Route-Level Protection

### `src/components/SubscriptionGuard.jsx`

**What it does:** A route wrapper that redirects users to `/billing-plan` if they navigate to a Pro page without a Pro subscription. Used in `App.jsx` on route definitions.

```jsx
const SubscriptionGuard = ({ children, requiredPlan = PLAN_LEVELS.FREE }) => {
    const { user, loading } = useSelector(state => state.auth);
    const location = useLocation();

    // Show spinner while auth loads (prevents flash-redirect)
    if (loading) return <Spinner />;

    // No user at all → go to login
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

    const userPlan = Number(user.plan) || PLAN_LEVELS.FREE;

    // Plan too low → go to billing with context
    if (userPlan < requiredPlan) {
        return (
            <Navigate
                to="/billing-plan"
                state={{
                    from: location,
                    restricted: true,
                    requiredPlan,
                    message: 'This section requires a Pro subscription.',
                }}
                replace
            />
        );
    }

    return children;
};
```

**Usage in App.jsx:**
```jsx
<Route
    path="/inventory/items"
    element={
        <SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}>
            <InventoryItems />
        </SubscriptionGuard>
    }
/>
```

---

## Security Model Summary

| Layer | Mechanism | What It Blocks |
|---|---|---|
| **Backend Route Group** | `requireFeature('inventory_management')` in `routes/index.js` | Direct API calls to `/api/v1/inventory/*` by Free users |
| **Backend POST handlers** | `requireUnderLimit('invoices')` on create routes | Creating records beyond plan limits |
| **Frontend Route** | `SubscriptionGuard` wrapping page components | Navigating to Pro pages in the browser |
| **Frontend UI** | `FeatureGate mode="hide"` | Hides Pro UI elements entirely from Free users |
| **Frontend UI** | `FeatureGate mode="lock"` | Shows Pro features as grayed/disabled → redirects to upgrade |
| **Frontend Bulk** | `BulkActionBar` per-action gating | Specific bulk actions gated without hiding the whole bar |

> [!IMPORTANT]
> The backend enforcement layers are the security boundary. Frontend gating is UX only — it can be bypassed by any user with browser devtools. The backend middleware ensures a Free user cannot create data or access Pro features even via direct API calls.
