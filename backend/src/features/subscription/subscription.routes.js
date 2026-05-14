import express from "express";
import { getPlans, getSubscriptionUsage } from "./subscription.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

// ─── Public router — no authentication required ────────────────────────────
// The frontend fetches /plans on every cold-start to drive plan-feature gating.
// Keeping this public means it resolves even before cookies are attached.
const publicRouter = express.Router();

/**
 * GET /api/v1/subscription/plans
 * Returns the full plan catalog (names, features, limits).
 * No auth required — plan metadata is not sensitive.
 */
publicRouter.get("/plans", cacheMiddleware(3600), getPlans);

// ─── Protected router — requires authMiddleware + companyAuthMiddleware ─────
const protectedRouter = express.Router();

/**
 * GET /api/v1/subscription/usage
 * Returns current user's plan + usage stats relative to plan limits.
 */
protectedRouter.get("/usage", cacheMiddleware(300), getSubscriptionUsage);

export { publicRouter as publicSubscriptionRouter, protectedRouter as protectedSubscriptionRouter };

