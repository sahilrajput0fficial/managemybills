import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store/index.js';
import { checkUserSession } from './store/slices/authSlice.js';
import { fetchCompanies } from './store/slices/companySlice.js';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import SubscriptionGuard from './components/SubscriptionGuard.jsx';
import { PLAN_LEVELS } from './constants/plans.js';
import DashboardLayout from './components/layout/DashboardLayout.jsx';

// Eagerly load auth & layout pages (they are lightweight and needed immediately)
import Login from './features/auth/pages/Login.jsx';
import Signup from './features/auth/pages/Signup.jsx';
import ForgotPassword from './features/auth/pages/ForgotPassword.jsx';
import VerifyEmail from './features/auth/pages/VerifyEmail.jsx';
import NotFound from './components/layout/NotFound.jsx';
import Toaster from './components/ui/Toast.jsx';
import { setToasterRef } from './lib/toast.js';

// ──────────────────────────────────────────────────────────────────────────────
// LAZY-LOADED page components — each import() becomes a separate JS chunk that
// is only downloaded when the user navigates to that route.
// ──────────────────────────────────────────────────────────────────────────────

// Dashboard
const DashboardOverview = lazy(() => import('./features/dashboard/pages/DashboardOverview.jsx'));
const RecycleBin = lazy(() => import('./features/dashboard/pages/RecycleBin.jsx'));
const BillingPlan = lazy(() => import('./features/dashboard/pages/BillingPlan.jsx'));
const Support = lazy(() => import('./features/dashboard/pages/Support.jsx'));

// Auth / Profile
const Profile = lazy(() => import('./features/auth/pages/Profile.jsx'));

// Parties
const PartiesCustomers = lazy(() => import('./features/customers/pages/PartiesCustomers.jsx'));
const PartiesSuppliers = lazy(() => import('./features/suppliers/pages/PartiesSuppliers.jsx'));
const PartiesLedger = lazy(() => import('./features/parties/pages/PartiesLedger.jsx'));
const PartiesStatements = lazy(() => import('./features/parties/pages/PartiesStatements.jsx'));
const PartiesOutstanding = lazy(() => import('./features/parties/pages/PartiesOutstanding.jsx'));

// Sales
const SalesInvoices = lazy(() => import('./features/invoices/pages/SalesInvoices.jsx'));
const SalesEstimates = lazy(() => import('./features/sales_estimates/pages/SalesEstimates.jsx'));
const SalesOrders = lazy(() => import('./features/sales_orders/pages/SalesOrders.jsx'));
const SalesPayments = lazy(() => import('./features/payments/pages/SalesPayments.jsx'));
const SalesReturns = lazy(() => import('./features/sales_returns/pages/SalesReturns.jsx'));

// Purchase
const PurchaseBills = lazy(() => import('./features/purchase_bills/pages/PurchaseBills.jsx'));
const PurchasePayments = lazy(() => import('./features/payments/pages/PurchasePayments.jsx'));
const PurchaseOrders = lazy(() => import('./features/purchase_orders/pages/PurchaseOrders.jsx'));
const PurchaseReturns = lazy(() => import('./features/purchase_returns/pages/PurchaseReturns.jsx'));
const PurchaseVendorLedger = lazy(() => import('./features/parties/pages/PurchaseVendorLedger.jsx'));

// Cash & Bank
const CashBankAccounts = lazy(() => import('./features/accounts/pages/CashBankAccounts.jsx'));
const BankTransactions = lazy(() => import('./features/accounts/pages/BankTransactions.jsx'));
const CashTransactions = lazy(() => import('./features/accounts/pages/CashTransactions.jsx'));
const Cheques = lazy(() => import('./features/accounts/pages/Cheques.jsx'));

// Inventory
const InventoryItems = lazy(() => import('./features/inventory/pages/InventoryItems.jsx'));
const InventoryCategories = lazy(() => import('./features/inventory/pages/InventoryCategories.jsx'));
const InventoryBrands = lazy(() => import('./features/inventory/pages/InventoryBrands.jsx'));
const InventoryModels = lazy(() => import('./features/inventory/pages/InventoryModels.jsx'));
const InventoryUnits = lazy(() => import('./features/inventory/pages/InventoryUnits.jsx'));
const InventoryGodowns = lazy(() => import('./features/inventory/pages/InventoryGodowns.jsx'));
const InventoryTransfers = lazy(() => import('./features/inventory/pages/InventoryTransfers.jsx'));
const InventoryAdjustments = lazy(() => import('./features/inventory/pages/InventoryAdjustments.jsx'));
const InventoryAlerts = lazy(() => import('./features/inventory/pages/InventoryAlerts.jsx'));
const StockLedger = lazy(() => import('./features/inventory/pages/StockLedger.jsx'));

// Income & Expenses
const IncomeEntries = lazy(() => import('./features/income_expenses/pages/IncomeEntries.jsx'));
const ExpenseEntries = lazy(() => import('./features/income_expenses/pages/ExpenseEntries.jsx'));
const IncomeCategories = lazy(() => import('./features/income_expenses/pages/IncomeCategories.jsx'));
const ExpenseCategories = lazy(() => import('./features/income_expenses/pages/ExpenseCategories.jsx'));

// Reports — Sales
const SalesReports = lazy(() => import('./features/reports/pages/SalesReports.jsx'));
const SalesSummary = lazy(() => import('./features/reports/pages/SalesSummary.jsx'));
const ItemWiseSales = lazy(() => import('./features/reports/pages/ItemWiseSales.jsx'));
const CustomerWiseSales = lazy(() => import('./features/reports/pages/CustomerWiseSales.jsx'));
const SalesReturnReport = lazy(() => import('./features/reports/pages/SalesReturnReport.jsx'));

// Reports — Purchase
const PurchaseReports = lazy(() => import('./features/reports/pages/PurchaseReports.jsx'));
const PurchaseSummary = lazy(() => import('./features/reports/pages/PurchaseSummary.jsx'));
const ItemWisePurchase = lazy(() => import('./features/reports/pages/ItemWisePurchase.jsx'));
const VendorWisePurchase = lazy(() => import('./features/reports/pages/VendorWisePurchase.jsx'));
const PurchaseReturnReport = lazy(() => import('./features/reports/pages/PurchaseReturnReport.jsx'));

// Reports — Accounts & Tax
const AccountsTaxReports = lazy(() => import('./features/reports/pages/AccountsTaxReports.jsx'));
const GSTR1Report = lazy(() => import('./features/reports/pages/GSTR1Report.jsx'));
const GSTR3BSummary = lazy(() => import('./features/reports/pages/GSTR3BSummary.jsx'));
const ProfitLossStatement = lazy(() => import('./features/reports/pages/ProfitLossStatement.jsx'));
const BalanceSheet = lazy(() => import('./features/reports/pages/BalanceSheet.jsx'));
const CashFlowReport = lazy(() => import('./features/reports/pages/CashFlowReport.jsx'));
const DayBook = lazy(() => import('./features/reports/pages/DayBook.jsx'));

// Reports — Inventory
const InventoryReports = lazy(() => import('./features/reports/pages/InventoryReports.jsx'));
const StockSummary = lazy(() => import('./features/reports/pages/StockSummary.jsx'));
const LowStockReport = lazy(() => import('./features/reports/pages/LowStockReport.jsx'));
const ItemWiseStock = lazy(() => import('./features/reports/pages/ItemWiseStock.jsx'));
const StockValuation = lazy(() => import('./features/reports/pages/StockValuation.jsx'));
const StockAging = lazy(() => import('./features/reports/pages/StockAging.jsx'));
const GodownWiseStock = lazy(() => import('./features/reports/pages/GodownWiseStock.jsx'));

// Reports — Party
const PartyReports = lazy(() => import('./features/reports/pages/PartyReports.jsx'));
const PartyStatement = lazy(() => import('./features/reports/pages/PartyStatement.jsx'));
const PartyOutstanding = lazy(() => import('./features/reports/pages/PartyOutstanding.jsx'));
const PartyProfitability = lazy(() => import('./features/reports/pages/PartyProfitability.jsx'));

// Reports — TDS
const TDSReports = lazy(() => import('./features/reports/pages/TDSReports.jsx'));
const TDSPayable = lazy(() => import('./features/reports/pages/TDSPayable.jsx'));
const TDSReceivable = lazy(() => import('./features/reports/pages/TDSReceivable.jsx'));

// Utilities
const GSTCalculator = lazy(() => import('./features/utilities/pages/GSTCalculator.jsx'));
const HSNFinder = lazy(() => import('./features/utilities/pages/HSNFinder.jsx'));
const UnitConverter = lazy(() => import('./features/utilities/pages/UnitConverter.jsx'));
const CashCounter = lazy(() => import('./features/utilities/pages/CashCounter.jsx'));
const ExportData = lazy(() => import('./features/utilities/pages/ExportData.jsx'));
const ImportData = lazy(() => import('./features/utilities/pages/ImportData.jsx'));
const SampleTemplates = lazy(() => import('./features/utilities/pages/SampleTemplates.jsx'));
const BackupRestore = lazy(() => import('./features/utilities/pages/BackupRestore.jsx'));

// Settings
const SettingsOverview = lazy(() => import('./features/settings/pages/SettingsOverview.jsx'));
const WorkspaceSettings = lazy(() => import('./features/settings/pages/WorkspaceSettings.jsx'));
const PaymentSettings = lazy(() => import('./features/settings/pages/PaymentSettings.jsx'));
const StaffManagement = lazy(() => import('./features/settings/pages/StaffManagement.jsx'));
const InvoiceTemplates = lazy(() => import('./features/settings/pages/InvoiceTemplates.jsx'));
const SystemLogs = lazy(() => import('./features/settings/pages/SystemLogs.jsx'));
const ProfileSettings = lazy(() => import('./features/settings/pages/ProfileSettings.jsx'));

// ──────────────────────────────────────────────────────────────────────────────
// Page-level loading skeleton shown while a chunk is being downloaded
// ──────────────────────────────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="flex items-center justify-center h-screen w-full bg-white dark:bg-slate-950">
    <div className="flex flex-col items-center gap-4">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-slate-400 dark:text-slate-500">Loading...</p>
    </div>
  </div>
);

function AppContent() {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  React.useEffect(() => {
    dispatch(checkUserSession());
  }, [dispatch]);

  React.useEffect(() => {
    if (user) {
      dispatch(fetchCompanies());
    }
  }, [user, dispatch]);

  return (
    <BrowserRouter>
      {/* Suspense catches all lazy() route chunks — shows PageLoader while downloading */}
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Protected Routes (Wrapped in DashboardLayout) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/profile" element={<Profile />} />

              <Route path="/parties/customers" element={<PartiesCustomers />} />
              <Route path="/parties/suppliers" element={<PartiesSuppliers />} />
              <Route path="/parties/ledger" element={<PartiesLedger />} />
              <Route path="/parties/statements" element={<PartiesStatements />} />
              <Route path="/parties/outstanding" element={<PartiesOutstanding />} />

              <Route path="/sales/invoices" element={<SalesInvoices />} />
              <Route path="/sales/estimates" element={<SalesEstimates />} />
              <Route path="/sales/orders" element={<SalesOrders />} />
              <Route path="/sales/payments" element={<SalesPayments />} />
              <Route path="/sales/returns" element={<SalesReturns />} />

              <Route path="/purchase/bills" element={<PurchaseBills />} />
              <Route path="/purchase/payments" element={<PurchasePayments />} />
              <Route path="/purchase/orders" element={<PurchaseOrders />} />
              <Route path="/purchase/returns" element={<PurchaseReturns />} />

              <Route path="/cash-bank/accounts" element={<CashBankAccounts />} />
              <Route path="/cash-bank/bank-transactions" element={<BankTransactions />} />
              <Route path="/cash-bank/cash-transactions" element={<CashTransactions />} />
              <Route path="/cash-bank/cheques" element={<Cheques />} />

              <Route path="/inventory" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryItems /></SubscriptionGuard>} />
              <Route path="/inventory/items" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryItems /></SubscriptionGuard>} />
              <Route path="/inventory/products" element={<Navigate to="/inventory/items" replace />} />
              <Route path="/inventory/categories" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryCategories /></SubscriptionGuard>} />
              <Route path="/inventory/brands" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryBrands /></SubscriptionGuard>} />
              <Route path="/inventory/models" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryModels /></SubscriptionGuard>} />
              <Route path="/inventory/units" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryUnits /></SubscriptionGuard>} />
              <Route path="/inventory/warehouses" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryGodowns /></SubscriptionGuard>} />
              <Route path="/inventory/transfers" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryTransfers /></SubscriptionGuard>} />
              <Route path="/inventory/adjustments" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryAdjustments /></SubscriptionGuard>} />
              <Route path="/inventory/low-stock" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><InventoryAlerts /></SubscriptionGuard>} />
              <Route path="/inventory/stock-ledger" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><StockLedger /></SubscriptionGuard>} />

              <Route path="/income-expenses/income" element={<IncomeEntries />} />
              <Route path="/income-expenses/expenses" element={<ExpenseEntries />} />
              <Route path="/income-expenses/income-categories" element={<IncomeCategories />} />
              <Route path="/income-expenses/expense-categories" element={<ExpenseCategories />} />

              {/* Reports */}
              <Route path="/reports/sales" element={<SalesReports />} />
              <Route path="/reports/sales/summary" element={<SalesSummary />} />
              <Route path="/reports/sales/item-wise" element={<ItemWiseSales />} />
              <Route path="/reports/sales/customer-wise" element={<CustomerWiseSales />} />
              <Route path="/reports/sales/returns" element={<SalesReturnReport />} />
              <Route path="/reports/purchase" element={<PurchaseReports />} />
              <Route path="/reports/purchase/summary" element={<PurchaseSummary />} />
              <Route path="/reports/purchase/item-wise" element={<ItemWisePurchase />} />
              <Route path="/reports/purchase/vendor-wise" element={<VendorWisePurchase />} />
              <Route path="/reports/purchase/returns" element={<PurchaseReturnReport />} />
              <Route path="/reports/accounts-tax" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><AccountsTaxReports /></SubscriptionGuard>} />
              <Route path="/reports/accounts-tax/gstr-1" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><GSTR1Report /></SubscriptionGuard>} />
              <Route path="/reports/accounts-tax/gstr-3b" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><GSTR3BSummary /></SubscriptionGuard>} />
              <Route path="/reports/accounts-tax/p-l" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><ProfitLossStatement /></SubscriptionGuard>} />
              <Route path="/reports/accounts-tax/balance-sheet" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><BalanceSheet /></SubscriptionGuard>} />
              <Route path="/reports/accounts-tax/cash-flow" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><CashFlowReport /></SubscriptionGuard>} />
              <Route path="/reports/accounts-tax/day-book" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><DayBook /></SubscriptionGuard>} />
              <Route path="/reports/inventory" element={<InventoryReports />} />
              <Route path="/reports/inventory/stock-summary" element={<StockSummary />} />
              <Route path="/reports/inventory/low-stock" element={<LowStockReport />} />
              <Route path="/reports/inventory/item-wise" element={<ItemWiseStock />} />
              <Route path="/reports/inventory/valuation" element={<StockValuation />} />
              <Route path="/reports/inventory/aging" element={<StockAging />} />
              <Route path="/reports/inventory/godown-wise" element={<GodownWiseStock />} />
              <Route path="/reports/party" element={<PartyReports />} />
              <Route path="/reports/party/statement" element={<PartyStatement />} />
              <Route path="/reports/party/outstanding" element={<PartyOutstanding />} />
              <Route path="/reports/party/profitability" element={<PartyProfitability />} />
              <Route path="/reports/tds" element={<TDSReports />} />
              <Route path="/reports/tds/receivable" element={<TDSReceivable />} />
              <Route path="/reports/tds/payable" element={<TDSPayable />} />

              {/* Utilities */}
              <Route path="/utilities/gst-calculator" element={<GSTCalculator />} />
              <Route path="/utilities/hsn-finder" element={<HSNFinder />} />
              <Route path="/utilities/unit-converter" element={<UnitConverter />} />
              <Route path="/utilities/cash-counter" element={<CashCounter />} />
              <Route path="/utilities/export-data" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><ExportData /></SubscriptionGuard>} />
              <Route path="/utilities/import-data" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><ImportData /></SubscriptionGuard>} />
              <Route path="/utilities/sample-templates" element={<SampleTemplates />} />
              <Route path="/utilities/backup-restore" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><BackupRestore /></SubscriptionGuard>} />

              {/* Settings */}
              <Route path="/settings" element={<SettingsOverview />} />
              <Route path="/settings/workspace" element={<WorkspaceSettings />} />
              <Route path="/settings/payments" element={<PaymentSettings />} />
              <Route path="/settings/staff" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><StaffManagement /></SubscriptionGuard>} />
              <Route path="/settings/templates" element={<InvoiceTemplates />} />
              <Route path="/settings/profile" element={<ProfileSettings />} />

              <Route path="/audit-logs" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><SystemLogs /></SubscriptionGuard>} />
              <Route path="/recycle-bin" element={<SubscriptionGuard requiredPlan={PLAN_LEVELS.PRO}><RecycleBin /></SubscriptionGuard>} />
              <Route path="/billing-plan" element={<BillingPlan />} />
              <Route path="/support" element={<Support />} />
            </Route>
          </Route>

          {/* Global Fallback (Standalone Window) */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

function App() {
  return (
    <Provider store={store}>
      <Toaster ref={setToasterRef} />
      <AppContent />
    </Provider>
  );
}

export default App;
