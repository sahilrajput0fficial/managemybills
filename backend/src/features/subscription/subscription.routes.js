import express from "express";
import { getPlans, getSubscriptionUsage } from "./subscription.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

const router = express.Router();

/**
 * GET /api/v1/subscription/plans
 * Public endpoint — returns the full plan catalog (names, features, limits).
 * The frontend fetches this once on startup to drive UI gating.
 * No authentication required.
 */
router.get("/plans", cacheMiddleware(3600), getPlans);

/**
 * GET /api/v1/subscription/usage
 * Protected — requires authMiddleware (applied in routes/index.js).
 * Returns current user's plan + usage stats relative to plan limits.
 */
router.get("/usage", cacheMiddleware(300), getSubscriptionUsage);

export default router;
