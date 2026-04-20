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
import purchaseBillsRouter from "../features/purchase_bills/purchase_bills.routes.js";
import purchaseOrdersRouter from "../features/purchase_orders/purchase_orders.routes.js";
import purchaseReturnsRouter from "../features/purchase_returns/purchase_returns.routes.js";
import salesReturnRoutes from "../features/sales_returns/sales_returns.routes.js";
import salesOrderRoutes from "../features/sales_orders/sales_orders.routes.js";
import salesEstimateRoutes from "../features/sales_estimates/sales_estimates.routes.js";
import categoriesRouter from "../features/categories/categories.routes.js";
import incomeExpensesRouter from "../features/income_expenses/income_expenses.routes.js";
import inventoryRouter from "../features/inventory/inventory.routes.js";

import dashboardRouter from "../features/dashboard/dashboard.routes.js";

const router = express.Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);

// Feature routes with dual-layer security: 
// 1. Session check (authMiddleware) 
// 2. Multi-tenant isolation (companyAuthMiddleware)
router.use("/dashboard", authMiddleware, companyAuthMiddleware, dashboardRouter);
router.use("/companies", authMiddleware, companiesRouter);
router.use("/customer", authMiddleware, companyAuthMiddleware, customerRouter);
router.use("/supplier", authMiddleware, companyAuthMiddleware, supplierRouter);
router.use("/items", authMiddleware, companyAuthMiddleware, itemsRouter);
router.use("/invoices", authMiddleware, companyAuthMiddleware, invoiceRoutes);
router.use("/ledger", authMiddleware, companyAuthMiddleware, ledgerRouter);
router.use("/ledger-accounts", authMiddleware, companyAuthMiddleware, ledgerAccountRouter);
router.use("/accounts", authMiddleware, companyAuthMiddleware, accountsRouter);
router.use("/payments", authMiddleware, companyAuthMiddleware, paymentsRouter);
router.use("/purchase-bills", authMiddleware, companyAuthMiddleware, purchaseBillsRouter);
router.use("/purchase-orders", authMiddleware, companyAuthMiddleware, purchaseOrdersRouter);
router.use("/purchase-returns", authMiddleware, companyAuthMiddleware, purchaseReturnsRouter);
router.use("/sales-returns", authMiddleware, companyAuthMiddleware, salesReturnRoutes);
router.use("/sales-orders", authMiddleware, companyAuthMiddleware, salesOrderRoutes);
router.use("/sales-estimates", authMiddleware, companyAuthMiddleware, salesEstimateRoutes);
router.use("/categories", authMiddleware, companyAuthMiddleware, categoriesRouter);
router.use("/income-expenses", authMiddleware, companyAuthMiddleware, incomeExpensesRouter);
router.use("/inventory", authMiddleware, companyAuthMiddleware, inventoryRouter);
router.use(errorHandler);

export default router;
