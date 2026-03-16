import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Button from './components/ui/Button';
import Input from './components/ui/Input';
import Select from './components/ui/Select';
import Checkbox from './components/ui/Checkbox';
import Badge from './components/ui/Badge';
import Card from './components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from './components/ui/Table';
import EmptyState from './components/ui/EmptyState';
import Modal from './components/ui/Modal';
import { CompanyProvider } from './context/CompanyContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import DashboardOverview from './pages/DashboardOverview';
import SalesInvoices from './pages/SalesInvoices';
import InventoryItems from './pages/InventoryItems';
import InventoryCategories from './pages/InventoryCategories';
import InventoryBrands from './pages/InventoryBrands';
import InventoryModels from './pages/InventoryModels';
import InventoryUnits from './pages/InventoryUnits';
import InventoryGodowns from './pages/InventoryGodowns';
import InventoryTransfers from './pages/InventoryTransfers';
import InventoryAdjustments from './pages/InventoryAdjustments';
import InventoryAlerts from './pages/InventoryAlerts';
import SalesEstimates from './pages/SalesEstimates';
import SalesOrders from './pages/SalesOrders';
import SalesPayments from './pages/SalesPayments';
import SalesReturns from './pages/SalesReturns';
import PartiesCustomers from './pages/PartiesCustomers';
import PartiesSuppliers from './pages/PartiesSuppliers';
import PartiesLedger from './pages/PartiesLedger';
import PartiesStatements from './pages/PartiesStatements';
import PartiesOutstanding from './pages/PartiesOutstanding';
import PurchaseBills from './pages/PurchaseBills';
import PurchasePayments from './pages/PurchasePayments';
import PurchaseOrders from './pages/PurchaseOrders';
import PurchaseReturns from './pages/PurchaseReturns';
import PurchaseVendorLedger from './pages/PurchaseVendorLedger';
import CashBankAccounts from './pages/CashBankAccounts';
import BankTransactions from './pages/BankTransactions';
import CashTransactions from './pages/CashTransactions';
import Cheques from './pages/Cheques';
import IncomeEntries from './pages/IncomeEntries';
import ExpenseEntries from './pages/ExpenseEntries';
import IncomeCategories from './pages/IncomeCategories';
import ExpenseCategories from './pages/ExpenseCategories';
import SalesReports from './pages/reports/SalesReports';
import SalesSummary from './pages/reports/SalesSummary';
import ItemWiseSales from './pages/reports/ItemWiseSales';
import CustomerWiseSales from './pages/reports/CustomerWiseSales';
import SalesReturnReport from './pages/reports/SalesReturnReport';
import PurchaseReports from './pages/reports/PurchaseReports';
import PurchaseSummary from './pages/reports/PurchaseSummary';
import ItemWisePurchase from './pages/reports/ItemWisePurchase';
import VendorWisePurchase from './pages/reports/VendorWisePurchase';
import PurchaseReturnReport from './pages/reports/PurchaseReturnReport';
import AccountsTaxReports from './pages/reports/AccountsTaxReports';
import GSTR1Report from './pages/reports/GSTR1Report';
import GSTR3BSummary from './pages/reports/GSTR3BSummary';
import ProfitLossStatement from './pages/reports/ProfitLossStatement';
import BalanceSheet from './pages/reports/BalanceSheet';
import CashFlowReport from './pages/reports/CashFlowReport';
import DayBook from './pages/reports/DayBook';
import InventoryReports from './pages/reports/InventoryReports';
import StockSummary from './pages/reports/StockSummary';
import LowStockReport from './pages/reports/LowStockReport';
import ItemWiseStock from './pages/reports/ItemWiseStock';
import StockValuation from './pages/reports/StockValuation';
import StockAging from './pages/reports/StockAging';
import GodownWiseStock from './pages/reports/GodownWiseStock';
import PartyReports from './pages/reports/PartyReports';
import PartyStatement from './pages/reports/PartyStatement';
import PartyOutstanding from './pages/reports/PartyOutstanding';
import PartyProfitability from './pages/reports/PartyProfitability';
import TDSReports from './pages/reports/TDSReports';
import TDSPayable from './pages/reports/TDSPayable';
import GSTCalculator from './pages/utilities/GSTCalculator';
import HSNFinder from './pages/utilities/HSNFinder';
import UnitConverter from './pages/utilities/UnitConverter';
import CashCounter from './pages/utilities/CashCounter';
import ExportData from './pages/utilities/ExportData';
import ImportData from './pages/utilities/ImportData';
import SampleTemplates from './pages/utilities/SampleTemplates';
import BackupRestore from './pages/utilities/BackupRestore';
import TDSReceivable from './pages/reports/TDSReceivable';
import SettingsOverview from './pages/settings/SettingsOverview';
import WorkspaceSettings from './pages/settings/WorkspaceSettings';
import PaymentSettings from './pages/settings/PaymentSettings';
import StaffManagement from './pages/settings/StaffManagement';
import InvoiceTemplates from './pages/settings/InvoiceTemplates';
import SystemLogs from './pages/settings/SystemLogs';
import RecycleBin from './pages/RecycleBin';
import BillingPlan from './pages/BillingPlan';
import Support from './pages/Support';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import VerifyEmail from './pages/VerifyEmail';

const ComponentLibrary = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <main className="space-y-16 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <header>
        <h1 className="text-3xl font-extrabold mb-2 text-slate-900 dark:text-white">Component Library</h1>
        <p className="text-slate-500 dark:text-slate-400">Standardized UI components for the NowBilling24 SaaS platform.</p>
      </header>

      <section id="buttons">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">smart_button</span>
          <h2 className="text-xl font-bold">Buttons</h2>
        </div>
        <div className="flex flex-wrap gap-4 p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <Button onClick={() => alert('Primary Clicked')}>Primary Action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="danger">Delete Record</Button>
          <Button disabled>Disabled State</Button>
        </div>
      </section>

      <section id="form-elements">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">edit_note</span>
          <h2 className="text-xl font-bold">Form Elements</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="space-y-6">
            <Input label="Company Name" placeholder="e.g. Acme Corp" />
            <Input label="Email Address" type="email" icon="mail" placeholder="admin@example.com" />
            <Select
              label="Business Category"
              options={[
                { label: 'Retail', value: 'retail' },
                { label: 'Service Provider', value: 'service' },
                { label: 'Manufacturing', value: 'manufacturing' },
                { label: 'Wholesale', value: 'wholesale' }
              ]}
            />
          </div>
          <div className="space-y-6">
            <Input label="Search Records" icon="search" placeholder="Quick search..." />
            <Checkbox label="Send notification on completion" defaultChecked />
            <Checkbox label="Accept terms and conditions" />
          </div>
        </div>
      </section>

      <section id="status-badges">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">label</span>
          <h2 className="text-xl font-bold">Status Badges</h2>
        </div>
        <div className="flex flex-wrap gap-4 p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <Badge variant="draft">Draft</Badge>
          <Badge variant="pending">Pending</Badge>
          <Badge variant="confirmed">Confirmed</Badge>
          <Badge variant="paid">Paid</Badge>
          <Badge variant="overdue">Overdue</Badge>
          <Badge variant="cancelled">Cancelled</Badge>
        </div>
      </section>

      <section id="kpi-cards">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">analytics</span>
          <h2 className="text-xl font-bold">KPI Cards</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card title="Monthly Revenue" value="$42,850" icon="account_balance_wallet" trend="up" trendValue="15.2%" iconColor="emerald" />
          <Card title="Total Invoices" value="842" icon="description" trend="up" trendValue="8.4%" iconColor="blue" />
          <Card title="Pending Payments" value="12" icon="schedule" trend="down" trendValue="2.1%" iconColor="amber" />
          <Card title="Customer Growth" value="+156" icon="group_add" trend="up" trendValue="12.5%" iconColor="primary" />
        </div>
      </section>

      <section id="data-tables">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">table_rows</span>
          <h2 className="text-xl font-bold">Data Tables</h2>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <Table>
            <THead>
              <TR>
                <TH>Invoice #</TH>
                <TH>Client</TH>
                <TH>Amount</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              <TR>
                <TD className="font-bold">INV-001</TD>
                <TD>TechSolutions Inc.</TD>
                <TD>$1,250.00</TD>
                <TD><Badge variant="paid">Paid</Badge></TD>
                <TD className="flex gap-2">
                  <Button variant="ghost" className="p-1 min-w-0 h-auto"><span className="material-symbols-outlined text-sm">visibility</span></Button>
                  <Button variant="ghost" className="p-1 min-w-0 h-auto text-primary"><span className="material-symbols-outlined text-sm">edit</span></Button>
                </TD>
              </TR>
              <TR>
                <TD className="font-bold">INV-002</TD>
                <TD>Global Retail Corp</TD>
                <TD>$840.50</TD>
                <TD><Badge variant="pending">Pending</Badge></TD>
                <TD className="flex gap-2">
                  <Button variant="ghost" className="p-1 min-w-0 h-auto"><span className="material-symbols-outlined text-sm">visibility</span></Button>
                  <Button variant="ghost" className="p-1 min-w-0 h-auto text-primary"><span className="material-symbols-outlined text-sm">edit</span></Button>
                </TD>
              </TR>
            </TBody>
          </Table>
        </div>
      </section>

      <section id="interactive-dialogs">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">web_asset</span>
          <h2 className="text-xl font-bold">Interactive Dialogs</h2>
        </div>
        <div className="p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center gap-6">
          <p className="text-slate-500">Test our standardized modal implementation with backdrop blur.</p>
          <Button onClick={() => setIsModalOpen(true)}>Open Confirmation Modal</Button>
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Save Changes?"
            footer={
              <>
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Discard</Button>
                <Button onClick={() => { alert('Saved!'); setIsModalOpen(false); }}>Commit Changes</Button>
              </>
            }
          >
            <p className="text-slate-600 dark:text-slate-400">
              Are you sure you want to save these changes to the system configuration? This action will be logged and applied immediately.
            </p>
          </Modal>
        </div>
      </section>

      <section id="empty-states">
        <div className="flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-primary">space_dashboard</span>
          <h2 className="text-xl font-bold">Empty States</h2>
        </div>
        <EmptyState
          title="No Invoices Found"
          description="You haven't created any invoices yet. Start by adding your first invoice to track your sales."
          onAction={() => alert('New Invoice')}
          actionLabel="Create Invoice"
        />
      </section>
    </main>
  );
};

function App() {
  return (
    <AuthProvider>
      <CompanyProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            {/* Protected Routes (Wrapped in DashboardLayout) */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Routes>
                      <Route path="/" element={<DashboardOverview />} />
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
                      <Route path="/purchase/vendor-ledger" element={<PurchaseVendorLedger />} />

                      <Route path="/cash-bank/accounts" element={<CashBankAccounts />} />
                      <Route path="/cash-bank/bank-transactions" element={<BankTransactions />} />
                      <Route path="/cash-bank/cash-transactions" element={<CashTransactions />} />
                      <Route path="/cash-bank/cheques" element={<Cheques />} />

                      <Route path="/inventory/items" element={<InventoryItems />} />
                      <Route path="/inventory/products" element={<Navigate to="/inventory/items" replace />} />
                      {/* Inventory Sub-Modules placeholders - Redirecting to items for now */}
                      <Route path="/inventory/categories" element={<InventoryCategories />} />
                      <Route path="/inventory/brands" element={<InventoryBrands />} />
                      <Route path="/inventory/models" element={<InventoryModels />} />
                      <Route path="/inventory/units" element={<InventoryUnits />} />
                      <Route path="/inventory/warehouses" element={<InventoryGodowns />} />
                      <Route path="/inventory/transfers" element={<InventoryTransfers />} />
                      <Route path="/inventory/adjustments" element={<InventoryAdjustments />} />
                      <Route path="/inventory/low-stock" element={<InventoryAlerts />} />

                      <Route path="/income-expenses/income" element={<IncomeEntries />} />
                      <Route path="/income-expenses/expenses" element={<ExpenseEntries />} />
                      <Route path="/income-expenses/income-categories" element={<IncomeCategories />} />
                      <Route path="/income-expenses/expense-categories" element={<ExpenseCategories />} />

                      {/* Reports Routes */}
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
                      <Route path="/reports/accounts-tax" element={<AccountsTaxReports />} />
                      <Route path="/reports/accounts-tax/gstr-1" element={<GSTR1Report />} />
                      <Route path="/reports/accounts-tax/gstr-3b" element={<GSTR3BSummary />} />
                      <Route path="/reports/accounts-tax/p-l" element={<ProfitLossStatement />} />
                      <Route path="/reports/accounts-tax/balance-sheet" element={<BalanceSheet />} />
                      <Route path="/reports/accounts-tax/cash-flow" element={<CashFlowReport />} />
                      <Route path="/reports/accounts-tax/day-book" element={<DayBook />} />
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

                      {/* Utilities Routes */}
                      <Route path="/utilities/gst-calculator" element={<GSTCalculator />} />
                      <Route path="/utilities/hsn-finder" element={<HSNFinder />} />
                      <Route path="/utilities/unit-converter" element={<UnitConverter />} />
                      <Route path="/utilities/cash-counter" element={<CashCounter />} />
                      <Route path="/utilities/export-data" element={<ExportData />} />
                      <Route path="/utilities/import-data" element={<ImportData />} />
                      <Route path="/utilities/sample-templates" element={<SampleTemplates />} />
                      <Route path="/utilities/backup-restore" element={<BackupRestore />} />

                      {/* Settings Routes */}
                      <Route path="/settings" element={<SettingsOverview />} />
                      <Route path="/settings/workspace" element={<WorkspaceSettings />} />
                      <Route path="/settings/payments" element={<PaymentSettings />} />
                      <Route path="/settings/staff" element={<StaffManagement />} />
                      <Route path="/settings/templates" element={<InvoiceTemplates />} />
                      <Route path="/settings/profile" element={<WorkspaceSettings />} />


                      <Route path="/audit-logs" element={<SystemLogs />} />
                      <Route path="/recycle-bin" element={<RecycleBin />} />
                      <Route path="/billing-plan" element={<BillingPlan />} />
                      <Route path="/support" element={<Support />} />

                      <Route path="/components" element={<ComponentLibrary />} />
                      {/* Fallback */}
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </CompanyProvider>
    </AuthProvider>
  );
}

export default App;
