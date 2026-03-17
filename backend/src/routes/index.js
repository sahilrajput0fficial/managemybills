import express from "express";
import healthRouter from "./health.routes.js";
import authRouter from "./auth.routes.js";
import companiesRouter from "../features/companies/companies.routes.js";
import errorHandler from "../middlewares/errorHandler.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import customerRouter from "../features/customer/customer.routes.js";

const router = express.Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/companies", authMiddleware, companiesRouter);
router.use("/customer", authMiddleware, customerRouter);

export default router;
