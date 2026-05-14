import { NavLink, useLocation } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveCompanyId, selectActiveCompany } from '../../store/slices/companySlice';
import CreateCompanyModal from '../../features/companies/components/CreateCompanyModal';
import FeatureGate from '../FeatureGate';
import { PLAN_LEVELS, FEATURE_KEYS } from '../../constants/plans';

const SidebarItem = ({ icon, label, to = "#", isCollapsed = false, isLocked = false }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative flex items-center">
      <NavLink
        to={to}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={({ isActive }) => {
          const isActuallyActive = isActive && !isLocked;
          return `flex items-center gap-3 rounded-lg transition-all duration-300 w-full ${isCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-1.5'
            } ${isActuallyActive
              ? 'bg-primary text-white shadow-sm shadow-primary/20 font-bold'
              : isLocked 
                ? 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
            }`;
        }}
      >
        {({ isActive }) => {
          const isActuallyActive = isActive && !isLocked;
          return (
            <>
              <span className={`material-symbols-outlined text-[20px] ${isActuallyActive ? 'fill-current' : ''}`}
                style={{ fontVariationSettings: isActuallyActive ? "'FILL' 1" : "'FILL' 0" }}>
                {isLocked ? 'lock' : icon}
              </span>
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between min-w-0">
                  <span className="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>
                  {isLocked && (
                     <span className="material-symbols-outlined text-[14px] font-black text-amber-500/80 ml-1">workspace_premium</span>
                  )}
                </div>
              )}
            </>
          );
        }}
      </NavLink>

      {isCollapsed && showTooltip && (
        <div className="absolute left-14 top-1/2 -translate-y-1/2 z-50 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white opacity-100 pointer-events-none after:content-[''] after:absolute after:right-full after:top-1/2 after:-translate-y-1/2 after:border-8 after:border-y-transparent after:border-l-transparent after:border-r-slate-800 transition-all shadow-lg">
          {label}
        </div>
      )}
    </div>
  );
};

const NavGroup = ({ title, children, isCollapsed = false }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const hasActiveChild = React.Children.toArray(children).some(
      (child) => child.props.to && location.pathname.startsWith(child.props.to)
    );
    if (hasActiveChild) {
      setIsExpanded(true);
    }
  }, [location.pathname, children]);

  if (isCollapsed) {
    return (
      <div className="flex flex-col gap-1">
        {children}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 hover:text-slate-600 dark:hover:text-slate-200 transition-colors group mt-2"
      >
        <span>{title}</span>
        <span className={`material-symbols-outlined text-xs transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>
      <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
        {children}
      </div>
    </div>
  );
};

const Sidebar = ({ isCollapsed, onToggle }) => {
  const { companies } = useSelector(state => state.company);
  const activeCompany = useSelector(selectActiveCompany);
  const dispatch = useDispatch();
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectorRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target)) {
        setIsSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <aside
      className={`h-full bg-white dark:bg-slate-900 border-r border-slate-300 dark:border-slate-700 flex flex-col flex-shrink-0 relative transition-all duration-300 z-50 ${isCollapsed ? 'w-16' : 'w-[240px]'
        }`}
    >
      {/* Company Selector Section */}
      <div className="p-3 mb-2 flex-shrink-0">
        <div className="relative" ref={selectorRef}>
          <button
            onClick={() => setIsSelectorOpen(!isSelectorOpen)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group ${isCollapsed ? 'justify-center overflow-hidden h-12' : ''}`}
          >
            <div className="size-8 rounded bg-primary text-white flex items-center justify-center flex-shrink-0 font-black text-xs shadow-lg shadow-primary/20">
              {activeCompany?.logoUrl ? (
                <img
                  src={activeCompany.logoUrl}
                  alt="Logo"
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span className="material-symbols-outlined font-bold">{activeCompany.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 text-left overflow-hidden">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Active Workspace</p>
                <p className="text-xs font-black text-slate-900 dark:text-white truncate uppercase italic leading-none">{activeCompany.name}</p>
              </div>
            )}
            {!isCollapsed && (
              <span className={`material-symbols-outlined text-slate-400 text-sm transition-transform ${isSelectorOpen ? 'rotate-180' : ''}`}>
                unfold_more
              </span>
            )}
          </button>

          {/* Company Dropdown */}
          {isSelectorOpen && !isCollapsed && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-[100] animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
              <div className="p-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2">Switch Workspace</p>
                {companies.map(company => (
                  <button
                    key={company.id}
                    onClick={() => {
                      dispatch(setActiveCompanyId(company.id || company._id));
                      setIsSelectorOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors mb-1 ${activeCompany.id === company.id ? 'bg-primary/5 border border-primary/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'}`}
                  >
                    <div className={`size-7 rounded flex items-center justify-center text-[10px] font-black ${activeCompany.id === company.id ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                      {company?.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt="Logo"
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span className="material-symbols-outlined font-bold">{company?.name.charAt(0).toUpperCase() || '?'}</span>
              )}
                    </div>
                    <div className="text-left overflow-hidden">
                      <p className={`text-[11px] font-bold truncate ${activeCompany.id === company.id ? 'text-primary' : 'text-slate-700 dark:text-slate-300'}`}>{company?.name || 'Unknown'}</p>
                      <p className="text-[9px] text-slate-500 truncate">{company?.gstin || "Unregistered"}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Create New Company Button */}
        {!isCollapsed && (
          <button
            onClick={() => {
              setIsModalOpen(true);
              setIsSelectorOpen(false);
            }}
            className="w-full mt-3 flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined text-sm font-black group-hover:scale-110 transition-transform">add_circle</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Create New Company</span>
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-4 overflow-x-hidden custom-scrollbar">
        <NavGroup title="Overview" isCollapsed={isCollapsed}>
          <SidebarItem icon="dashboard" label="Dashboard" to="/dashboard" isCollapsed={isCollapsed} />
          <SidebarItem icon="smart_button" label="Components" to="/components" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Parties" isCollapsed={isCollapsed}>
          <SidebarItem icon="group" label="Customers" to="/parties/customers" isCollapsed={isCollapsed} />
          <SidebarItem icon="local_shipping" label="Suppliers" to="/parties/suppliers" isCollapsed={isCollapsed} />
          <SidebarItem icon="menu_book" label="Party Ledger" to="/parties/ledger" isCollapsed={isCollapsed} />
          <SidebarItem icon="analytics" label="Statements" to="/parties/statements" isCollapsed={isCollapsed} />
          <SidebarItem icon="account_balance_wallet" label="Outstanding" to="/parties/outstanding" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Sales" isCollapsed={isCollapsed}>
          <SidebarItem icon="description" label="Sales Invoices" to="/sales/invoices" isCollapsed={isCollapsed} />
          <SidebarItem icon="request_quote" label="Estimates/Quotations" to="/sales/estimates" isCollapsed={isCollapsed} />
          <SidebarItem icon="shopping_cart" label="Sales Orders" to="/sales/orders" isCollapsed={isCollapsed} />
          <SidebarItem icon="payments" label="Payments In" to="/sales/payments" isCollapsed={isCollapsed} />
          <SidebarItem icon="assignment_return" label="Sales Returns" to="/sales/returns" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Purchases" isCollapsed={isCollapsed}>
          <SidebarItem icon="receipt" label="Purchase Bill" to="/purchase/bills" isCollapsed={isCollapsed} />
          <SidebarItem icon="payments" label="Payment Out" to="/purchase/payments" isCollapsed={isCollapsed} />
          <SidebarItem icon="order_approve" label="Purchase Order" to="/purchase/orders" isCollapsed={isCollapsed} />
          <SidebarItem icon="assignment_return" label="Purchase Return" to="/purchase/returns" isCollapsed={isCollapsed} />
          {/* <SidebarItem icon="menu_book" label="Vendor Ledger" to="/purchase/vendor-ledger" isCollapsed={isCollapsed} /> */}
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <FeatureGate 
          feature={FEATURE_KEYS.INVENTORY_MANAGEMENT} 
          fallback={
            <NavGroup title="Inventory (Pro)" isCollapsed={isCollapsed}>
              <SidebarItem icon="lock" label="Upgrade to Pro" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} />
            </NavGroup>
          }
        >
          <NavGroup title="Inventory" isCollapsed={isCollapsed}>
            <SidebarItem icon="inventory_2" label="Items" to="/inventory/items" isCollapsed={isCollapsed} />
            <SidebarItem icon="menu_book" label="Stock Ledger" to="/inventory/stock-ledger" isCollapsed={isCollapsed} />
            <SidebarItem icon="category" label="Categories" to="/inventory/categories" isCollapsed={isCollapsed} />
            <SidebarItem icon="branding_watermark" label="Brands" to="/inventory/brands" isCollapsed={isCollapsed} />
            <SidebarItem icon="layers" label="Models" to="/inventory/models" isCollapsed={isCollapsed} />
            <SidebarItem icon="straighten" label="Units" to="/inventory/units" isCollapsed={isCollapsed} />
            <SidebarItem icon="warehouse" label="Godown / Warehouse" to="/inventory/warehouses" isCollapsed={isCollapsed} />
            <SidebarItem icon="move_item" label="Stock Transfer" to="/inventory/transfers" isCollapsed={isCollapsed} />
            <SidebarItem icon="settings_suggest" label="Stock Adjustment" to="/inventory/adjustments" isCollapsed={isCollapsed} />
            <SidebarItem icon="notification_important" label="Low Stock Alert" to="/inventory/low-stock" isCollapsed={isCollapsed} />
          </NavGroup>
        </FeatureGate>
        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />
        <NavGroup title="Cash & Bank" isCollapsed={isCollapsed}>
          <SidebarItem icon="account_balance" label="Accounts" to="/cash-bank/accounts" isCollapsed={isCollapsed} />
          <SidebarItem icon="swap_horiz" label="Bank Transactions" to="/cash-bank/bank-transactions" isCollapsed={isCollapsed} />
          <SidebarItem icon="payments" label="Cash Transactions" to="/cash-bank/cash-transactions" isCollapsed={isCollapsed} />
          <SidebarItem icon="contract_edit" label="Cheques" to="/cash-bank/cheques" isCollapsed={isCollapsed} />
        </NavGroup>

        <NavGroup title="Income & Expenses" isCollapsed={isCollapsed}>
          <SidebarItem icon="trending_up" label="Income Entry" to="/income-expenses/income" isCollapsed={isCollapsed} />
          <SidebarItem icon="trending_down" label="Expense Entry" to="/income-expenses/expenses" isCollapsed={isCollapsed} />
          <SidebarItem icon="category" label="Income Categories" to="/income-expenses/income-categories" isCollapsed={isCollapsed} />
          <SidebarItem icon="grid_view" label="Expense Categories" to="/income-expenses/expense-categories" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Reports" isCollapsed={isCollapsed}>
          <SidebarItem icon="analytics" label="Sales Reports" to="/reports/sales" isCollapsed={isCollapsed} />
          <SidebarItem icon="monitoring" label="Purchase Reports" to="/reports/purchase" isCollapsed={isCollapsed} />
          <FeatureGate feature={FEATURE_KEYS.ADVANCED_ANALYTICS} fallback={<SidebarItem icon="lock" label="Accounts & Tax (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} />}>
            <SidebarItem icon="account_balance_wallet" label="Accounts & Tax" to="/reports/accounts-tax" isCollapsed={isCollapsed} />
          </FeatureGate>
          <SidebarItem icon="inventory" label="Inventory Reports" to="/reports/inventory" isCollapsed={isCollapsed} />
          <SidebarItem icon="groups" label="Party Reports" to="/reports/party" isCollapsed={isCollapsed} />
          <SidebarItem icon="receipt_long" label="TDS Reports" to="/reports/tds" isCollapsed={isCollapsed} />
        </NavGroup>


        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Basic Utilities" isCollapsed={isCollapsed}>
          <SidebarItem icon="calculate" label="GST Calculator" to="/utilities/gst-calculator" isCollapsed={isCollapsed} />
          <SidebarItem icon="find_in_page" label="HSN/SAC Finder" to="/utilities/hsn-finder" isCollapsed={isCollapsed} />
          <SidebarItem icon="balance" label="Unit Converter" to="/utilities/unit-converter" isCollapsed={isCollapsed} />
          <SidebarItem icon="payments" label="Cash Counter" to="/utilities/cash-counter" isCollapsed={isCollapsed} />
        </NavGroup>

        <FeatureGate 
          feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} 
          fallback={
            <NavGroup title="Data Management (Pro)" isCollapsed={isCollapsed}>
              <SidebarItem icon="lock" label="Unlock Pro Features" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} />
            </NavGroup>
          }
        >
          <NavGroup title="Data Management" isCollapsed={isCollapsed}>
            <SidebarItem icon="download" label="Export Data" to="/utilities/export-data" isCollapsed={isCollapsed} />
            <SidebarItem icon="upload" label="Import Data" to="/utilities/import-data" isCollapsed={isCollapsed} />
            <SidebarItem icon="folder_open" label="Sample Templates" to="/utilities/sample-templates" isCollapsed={isCollapsed} />
            <SidebarItem icon="backup" label="Backup & Restore" to="/utilities/backup-restore" isCollapsed={isCollapsed} />
          </NavGroup>
        </FeatureGate>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Settings" isCollapsed={isCollapsed}>
          <SidebarItem icon="workspaces" label="Workspace Settings" to="/settings/workspace" isCollapsed={isCollapsed} />
          <SidebarItem icon="credit_card" label="Payment Settings" to="/settings/payments" isCollapsed={isCollapsed} />
          <FeatureGate 
            feature={FEATURE_KEYS.STAFF_MANAGEMENT} 
            fallback={
               <SidebarItem icon="lock" label="Staff Management (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} />
            }
          >
            <SidebarItem icon="manage_accounts" label="Staff Management" to="/settings/staff" isCollapsed={isCollapsed} />
          </FeatureGate>
          <SidebarItem icon="description" label="Invoice Templates" to="/settings/templates" isCollapsed={isCollapsed} />
          <SidebarItem icon="settings" label="All Settings" to="/settings" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />
        <FeatureGate 
          feature={FEATURE_KEYS.ADVANCED_ANALYTICS} 
          fallback={<SidebarItem icon="lock" label="Audit Logs (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} />}
        >
          <NavGroup title="Audit Logs" isCollapsed={isCollapsed}>
            <SidebarItem icon="description" label="Audit Logs" to="/audit-logs" isCollapsed={isCollapsed} />
          </NavGroup>
        </FeatureGate>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <FeatureGate 
          feature={FEATURE_KEYS.ADVANCED_ANALYTICS} 
          fallback={<SidebarItem icon="lock" label="Recycle Bin (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} />}
        >
          <NavGroup title="Recycle Bin" isCollapsed={isCollapsed}>
            <SidebarItem icon="delete" label="Recycle Bin" to="/recycle-bin" isCollapsed={isCollapsed} />
          </NavGroup>
        </FeatureGate>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Account & Support" isCollapsed={isCollapsed}>
          <SidebarItem icon="credit_score" label="Billing & Plan" to="/billing-plan" isCollapsed={isCollapsed} />
          <SidebarItem icon="contact_support" label="Help & Support" to="/support" isCollapsed={isCollapsed} />
        </NavGroup>
      </div>

      <div className="mt-auto flex flex-col items-center gap-2 p-3 pb-4">
        <button
          onClick={onToggle}
          className="flex h-10 w-full items-center justify-center border-t border-slate-200 dark:border-slate-800 mt-2 pt-2 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <span className={`material-symbols-outlined transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}>
            keyboard_double_arrow_left
          </span>
        </button>
      </div>

      <CreateCompanyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </aside>
  );
};

export default Sidebar;
