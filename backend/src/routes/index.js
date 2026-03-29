import express from "express";
import healthRouter from "./health.routes.js";
import authRouter from "./auth.routes.js";
import companiesRouter from "../features/companies/companies.routes.js";
import errorHandler from "../middlewares/errorHandler.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import customerRouter from "../features/customer/customer.routes.js";
import supplierRouter from "../features/suppliers/supplier.routes.js";
import itemsRouter from "../features/items/items.routes.js";
import invoiceRoutes from '../features/invoices/invoices.routes.js';
import ledgerRouter from "../features/ledger/ledger.routes.js";
import accountsRouter from "../features/accounts/accounts.routes.js";
import paymentsRouter from "../features/payments/payment.router.js";

const router = express.Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/companies", authMiddleware, companiesRouter);
router.use("/customer", authMiddleware, customerRouter);
router.use("/supplier", authMiddleware, supplierRouter);
router.use("/items", authMiddleware, itemsRouter);
router.use("/invoices", authMiddleware, invoiceRoutes);
router.use("/ledger", authMiddleware, ledgerRouter);
router.use("/accounts", authMiddleware, accountsRouter);
router.use("/payments", authMiddleware, paymentsRouter);

export default router;
