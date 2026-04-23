import express from "express";
import { getDashboardData } from "./dashboard.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

const router = express.Router();

router.get("/", cacheMiddleware(120), getDashboardData);

export default router;
