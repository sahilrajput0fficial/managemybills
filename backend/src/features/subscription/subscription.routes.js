import express from "express";
import { getPlans, getSubscriptionUsage } from "./subscription.controller.js";

const router = express.Router();

/**
 * GET /api/v1/subscription/plans
 * Public endpoint — returns the full plan catalog (names, features, limits).
 * The frontend fetches this once on startup to drive UI gating.
 * No authentication required.
 */
router.get("/plans", getPlans);

/**
 * GET /api/v1/subscription/usage
 * Protected — requires authMiddleware (applied in routes/index.js).
 * Returns current user's plan + usage stats relative to plan limits.
 */
router.get("/usage", getSubscriptionUsage);

export default router;
