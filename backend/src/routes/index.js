import express from "express";
import healthRouter from "./health.routes.js";
import authRouter from "./auth.routes.js";
import companiesRouter from "../features/companies/companies.routes.js";
import errorHandler from "../middlewares/errorHandler.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import companyAuthMiddleware from "../middlewares/companyAuthMiddleware.js";
import customerRouter from "../features/customer/customer.routes.js";
import supplierRouter from "../features/suppliers/supplier.routes.js";
import itemsRouter from "../features/items/items.routes.js";
import invoiceRoutes from '../features/invoices/invoices.routes.js';
import ledgerRouter from "../features/ledger/ledger.routes.js";
import ledgerAccountRouter from "../features/ledger/ledger_account.routes.js";
import accountsRouter from "../features/accounts/accounts.routes.js";
import paymentsRouter from "../features/payments/payment.router.js";
import purchasesRouter from "../features/purchases/purchases.routes.js";


const router = express.Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);

// Feature routes with dual-layer security: 
// 1. Session check (authMiddleware) 
// 2. Multi-tenant isolation (companyAuthMiddleware)
router.use("/companies", authMiddleware, companiesRouter);
router.use("/customer", authMiddleware, companyAuthMiddleware, customerRouter);
router.use("/supplier", authMiddleware, companyAuthMiddleware, supplierRouter);
router.use("/items", authMiddleware, companyAuthMiddleware, itemsRouter);
router.use("/invoices", authMiddleware, companyAuthMiddleware, invoiceRoutes);
router.use("/ledger", authMiddleware, companyAuthMiddleware, ledgerRouter);
router.use("/ledger-accounts", authMiddleware, companyAuthMiddleware, ledgerAccountRouter);
router.use("/accounts", authMiddleware, companyAuthMiddleware, accountsRouter);
router.use("/payments", authMiddleware, companyAuthMiddleware, paymentsRouter);
router.use("/purchases", authMiddleware, companyAuthMiddleware, purchasesRouter);



export default router;
