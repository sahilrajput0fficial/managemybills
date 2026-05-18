import { NavLink, useLocation } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveCompanyId, selectActiveCompany } from '../../store/slices/companySlice';
import CreateCompanyModal from '../../features/companies/components/CreateCompanyModal';
import FeatureGate from '../FeatureGate';
import { PLAN_LEVELS, FEATURE_KEYS } from '../../constants/plans';

const SidebarItem = ({ icon, label, to = "#", isCollapsed = false, isLocked = false, isNested = false, isFavorite = false, badge = null }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className={`relative flex items-center w-full ${isNested && !isCollapsed ? 'pl-4 ml-4 border-l border-slate-150 dark:border-slate-800/80' : ''}`}>
      <NavLink
        to={to}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={({ isActive }) => {
          const isActuallyActive = isActive && !isLocked;
          return `flex items-center gap-3 rounded-lg transition-all duration-200 w-full ${
            isCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-1.5'
          } ${
            isActuallyActive
              ? 'bg-primary/10 text-primary font-bold dark:bg-primary/20 dark:text-primary'
              : isLocked 
                ? 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white'
          }`;
        }}
      >
        {({ isActive }) => {
          const isActuallyActive = isActive && !isLocked;
          return (
            <>
              {isNested && !isCollapsed ? (
                /* Custom Dotted Circular Badge enclosing the actual Subsection Icon */
                <div className="size-5 rounded-full border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center flex-shrink-0 bg-slate-50/30 dark:bg-slate-900/20 group-hover:border-slate-400 dark:group-hover:border-slate-650 transition-colors">
                  <span className={`material-symbols-outlined text-[12px] transition-colors ${
                    isActuallyActive 
                      ? 'text-primary font-bold' 
                      : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                  }`}>
                    {isLocked ? 'lock' : icon}
                  </span>
                </div>
              ) : isFavorite ? (
                /* Hollow/Solid Gold Star Icon */
                <span 
                  className={`material-symbols-outlined text-[18px] transition-colors ${
                    isActuallyActive ? 'text-amber-500 fill-current' : 'text-slate-400 dark:text-slate-500'
                  }`}
                  style={{ fontVariationSettings: isActuallyActive ? "'FILL' 1" : "'FILL' 0" }}
                >
                  star
                </span>
              ) : (
                /* Default Material Icon */
                <span className={`material-symbols-outlined text-[20px] ${isActuallyActive ? 'fill-current' : ''}`}
                  style={{ fontVariationSettings: isActuallyActive ? "'FILL' 1" : "'FILL' 0" }}>
                  {isLocked ? 'lock' : icon}
                </span>
              )}
              
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between min-w-0">
                  <span className="text-[12.5px] font-medium whitespace-nowrap overflow-hidden text-ellipsis tracking-tight">{label}</span>
                  {isLocked && (
                    <span className="material-symbols-outlined text-[14px] font-black text-amber-500/80 ml-1">workspace_premium</span>
                  )}
                  {badge !== null && (
                    <span className="bg-rose-500/10 text-rose-500 dark:bg-rose-500/20 text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none scale-90">
                      {badge}
                    </span>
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

const NavGroup = ({ title, icon, children, isCollapsed = false, searchQuery = "" }) => {
  const location = useLocation();

  // Calculate if this group has an active child link on first mount
  const checkActiveChild = () => {
    return React.Children.toArray(children).some(
      (child) => child.props.to && location.pathname.startsWith(child.props.to)
    );
  };

  const [isExpanded, setIsExpanded] = useState(checkActiveChild());

  useEffect(() => {
    if (checkActiveChild() || searchQuery) {
      setIsExpanded(true);
    }
  }, [location.pathname, children, searchQuery]);

  // Dynamically filter children matching local list search query
  const visibleChildren = React.Children.toArray(children).filter(child => {
    if (!searchQuery) return true;
    return child.props.label?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Hide the entire group if no child elements match search query
  if (visibleChildren.length === 0) return null;

  if (isCollapsed) {
    return (
      <div className="flex flex-col gap-1">
        {visibleChildren}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 hover:text-slate-650 dark:hover:text-slate-200 transition-colors group mt-2"
      >
        <div className="flex items-center gap-1.5">
          {icon && (
            <span className="material-symbols-outlined text-[13px] text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-350 transition-colors">
              {icon}
            </span>
          )}
          <span>{title}</span>
        </div>
        <span className={`material-symbols-outlined text-xs transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>
      <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-200 ${isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
        {visibleChildren}
      </div>
    </div>
  );
};

const Sidebar = ({ isCollapsed, onToggle }) => {
  const { companies } = useSelector(state => state.company);
  const activeCompany = useSelector(selectActiveCompany);
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const selectorRef = useRef(null);
  const searchInputRef = useRef(null);

  const userName = user?.name || 'Sahil Rajput';
  const userEmail = user?.email || 'rajpootsahil51@gmail.com';
  const userImage = user?.avatarUrl || null;
  const userInitial = userName.charAt(0).toUpperCase();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target)) {
        setIsSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hotkey listener: pressing '/' focuses the search input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <aside
      className={`h-full bg-white dark:bg-slate-900 border-r border-slate-300 dark:border-slate-700 flex flex-col flex-shrink-0 relative transition-all duration-300 z-50 ${isCollapsed ? 'w-16' : 'w-[240px]'}`}
    >
      {/* Workspace Selector & Top-Right Toggle Section */}
      {isCollapsed ? (
        <div className="p-3 mb-2 flex-shrink-0 flex flex-col items-center gap-3">
          <button
            onClick={onToggle}
            className="size-10 rounded-xl bg-gradient-to-tr from-primary to-violet-500 text-white flex items-center justify-center font-black text-sm shadow-md hover:scale-105 transition-all"
            title="Expand Sidebar"
          >
            {activeCompany?.logoUrl ? (
              <img
                src={activeCompany.logoUrl}
                alt="Logo"
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <span>{activeCompany?.name?.charAt(0).toUpperCase() || 'W'}</span>
            )}
          </button>
        </div>
      ) : (
        <div className="p-3 mb-1 flex-shrink-0 border-b border-slate-100 dark:border-slate-800/80">
          <div className="relative w-full" ref={selectorRef}>
            <button
              onClick={() => setIsSelectorOpen(!isSelectorOpen)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-slate-100 dark:border-slate-800/40 transition-all text-left"
            >
              <div className="size-6 rounded-md bg-gradient-to-tr from-primary to-violet-500 text-white flex items-center justify-center flex-shrink-0 font-black text-[10px] shadow-sm">
                {activeCompany?.logoUrl ? (
                  <img
                    src={activeCompany.logoUrl}
                    alt="Logo"
                    className="w-full h-full object-cover rounded-md"
                  />
                ) : (
                  <span>{activeCompany?.name?.charAt(0).toUpperCase() || 'W'}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-black text-slate-800 dark:text-slate-100 truncate uppercase tracking-tight italic">{activeCompany?.name}</p>
              </div>
              <span className="material-symbols-outlined text-slate-400 text-xs">
                unfold_more
              </span>
            </button>

            {/* Switch Workspace Dropdown */}
            {isSelectorOpen && (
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
                          <span className="material-symbols-outlined font-bold text-xs">{company?.name?.charAt(0).toUpperCase() || '?'}</span>
                        )}
                      </div>
                      <div className="text-left overflow-hidden">
                        <p className={`text-[11px] font-bold truncate ${activeCompany.id === company.id ? 'text-primary' : 'text-slate-700 dark:text-slate-300'}`}>{company?.name || 'Unknown'}</p>
                        <p className="text-[9px] text-slate-500 truncate">{company?.gstin || "Unregistered"}</p>
                      </div>
                    </button>
                  ))}
                  
                  {/* Create New Workspace Inside Dropdown */}
                  <button
                    onClick={() => {
                      setIsModalOpen(true);
                      setIsSelectorOpen(false);
                    }}
                    className="w-full mt-2 flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-slate-350 dark:border-slate-700 text-slate-500 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all text-xs font-bold uppercase tracking-wider text-[9px]"
                  >
                    <span className="material-symbols-outlined text-xs font-black">add_circle</span>
                    Create Company
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Local Search Input Box */}
      {!isCollapsed && (
        <div className="px-3 mb-2 mt-2 flex-shrink-0">
          <div className="relative flex items-center group">
            <span className="material-symbols-outlined absolute left-3 text-slate-400 group-focus-within:text-primary transition-colors text-sm font-bold">
              search
            </span>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-900 border border-slate-200 dark:border-slate-700/80 focus:border-primary dark:focus:border-primary/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none transition-all"
            />
            <span className="absolute right-2.5 px-1.5 py-0.5 text-[9px] font-black text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded leading-none select-none">
              /
            </span>
          </div>
        </div>
      )}

      {/* Navigation Scroll Container */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-4 overflow-x-hidden custom-scrollbar">
        
        {/* Dynamic Favorites (outlines star items) */}
        {!isCollapsed && !searchQuery && (
          <>
            <NavGroup title="Favorites" icon="star" isCollapsed={isCollapsed} searchQuery={searchQuery}>
              <SidebarItem icon="star" label="Dashboard" to="/dashboard" isCollapsed={isCollapsed} isFavorite={true} />
              <SidebarItem icon="star" label="Sales Invoices" to="/sales/invoices" isCollapsed={isCollapsed} isFavorite={true} />
              <SidebarItem icon="star" label="Inventory Items" to="/inventory/items" isCollapsed={isCollapsed} isFavorite={true} />
            </NavGroup>
            <hr className="border-slate-100 dark:border-slate-800/60 mx-1 opacity-50" />
          </>
        )}

        <NavGroup title="Overview" icon="explore" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="dashboard" label="Dashboard" to="/dashboard" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="smart_button" label="Components" to="/components" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <NavGroup title="Parties" icon="groups" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="group" label="Customers" to="/parties/customers" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="local_shipping" label="Suppliers" to="/parties/suppliers" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="menu_book" label="Party Ledger" to="/parties/ledger" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="analytics" label="Statements" to="/parties/statements" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="account_balance_wallet" label="Outstanding" to="/parties/outstanding" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <NavGroup title="Sales" icon="sell" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="description" label="Sales Invoices" to="/sales/invoices" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="request_quote" label="Estimates/Quotations" to="/sales/estimates" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="shopping_cart" label="Sales Orders" to="/sales/orders" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="payments" label="Payments In" to="/sales/payments" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="assignment_return" label="Sales Returns" to="/sales/returns" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <NavGroup title="Purchases" icon="shopping_bag" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="receipt" label="Purchase Bill" to="/purchase/bills" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="payments" label="Payment Out" to="/purchase/payments" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="order_approve" label="Purchase Order" to="/purchase/orders" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="assignment_return" label="Purchase Return" to="/purchase/returns" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <FeatureGate 
          feature={FEATURE_KEYS.INVENTORY_MANAGEMENT} 
          fallback={
            <NavGroup title="Inventory (Pro)" icon="inventory" isCollapsed={isCollapsed} searchQuery={searchQuery}>
              <SidebarItem icon="lock" label="Upgrade to Pro" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} isNested={true} />
            </NavGroup>
          }
        >
          <NavGroup title="Inventory" icon="inventory" isCollapsed={isCollapsed} searchQuery={searchQuery}>
            <SidebarItem icon="inventory_2" label="Items" to="/inventory/items" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="menu_book" label="Stock Ledger" to="/inventory/stock-ledger" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="category" label="Categories" to="/inventory/categories" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="branding_watermark" label="Brands" to="/inventory/brands" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="layers" label="Models" to="/inventory/models" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="straighten" label="Units" to="/inventory/units" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="warehouse" label="Godown / Warehouse" to="/inventory/warehouses" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="move_item" label="Stock Transfer" to="/inventory/transfers" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="settings_suggest" label="Stock Adjustment" to="/inventory/adjustments" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="notification_important" label="Low Stock Alert" to="/inventory/low-stock" isCollapsed={isCollapsed} isNested={true} badge="12" />
          </NavGroup>
        </FeatureGate>

        <NavGroup title="Cash & Bank" icon="account_balance" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="account_balance" label="Accounts" to="/cash-bank/accounts" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="swap_horiz" label="Bank Transactions" to="/cash-bank/bank-transactions" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="payments" label="Cash Transactions" to="/cash-bank/cash-transactions" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="contract_edit" label="Cheques" to="/cash-bank/cheques" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <NavGroup title="Income & Expenses" icon="account_balance_wallet" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="trending_up" label="Income Entry" to="/income-expenses/income" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="trending_down" label="Expense Entry" to="/income-expenses/expenses" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="category" label="Income Categories" to="/income-expenses/income-categories" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="grid_view" label="Expense Categories" to="/income-expenses/expense-categories" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <NavGroup title="Reports" icon="analytics" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="analytics" label="Sales Reports" to="/reports/sales" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="monitoring" label="Purchase Reports" to="/reports/purchase" isCollapsed={isCollapsed} isNested={true} />
          <FeatureGate feature={FEATURE_KEYS.ADVANCED_ANALYTICS} fallback={<SidebarItem icon="lock" label="Accounts & Tax (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} isNested={true} />}>
            <SidebarItem icon="account_balance_wallet" label="Accounts & Tax" to="/reports/accounts-tax" isCollapsed={isCollapsed} isNested={true} />
          </FeatureGate>
          <SidebarItem icon="inventory" label="Inventory Reports" to="/reports/inventory" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="groups" label="Party Reports" to="/reports/party" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="receipt_long" label="TDS Reports" to="/reports/tds" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <NavGroup title="Basic Utilities" icon="construction" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="calculate" label="GST Calculator" to="/utilities/gst-calculator" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="find_in_page" label="HSN/SAC Finder" to="/utilities/hsn-finder" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="balance" label="Unit Converter" to="/utilities/unit-converter" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="payments" label="Cash Counter" to="/utilities/cash-counter" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <FeatureGate 
          feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} 
          fallback={
            <NavGroup title="Data Management (Pro)" icon="database" isCollapsed={isCollapsed} searchQuery={searchQuery}>
              <SidebarItem icon="lock" label="Unlock Pro Features" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} isNested={true} />
            </NavGroup>
          }
        >
          <NavGroup title="Data Management" icon="database" isCollapsed={isCollapsed} searchQuery={searchQuery}>
            <SidebarItem icon="download" label="Export Data" to="/utilities/export-data" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="upload" label="Import Data" to="/utilities/import-data" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="folder_open" label="Sample Templates" to="/utilities/sample-templates" isCollapsed={isCollapsed} isNested={true} />
            <SidebarItem icon="backup" label="Backup & Restore" to="/utilities/backup-restore" isCollapsed={isCollapsed} isNested={true} />
          </NavGroup>
        </FeatureGate>

        <NavGroup title="Settings" icon="settings" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="workspaces" label="Workspace Settings" to="/settings/workspace" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="credit_card" label="Payment Settings" to="/settings/payments" isCollapsed={isCollapsed} isNested={true} />
          <FeatureGate 
            feature={FEATURE_KEYS.STAFF_MANAGEMENT} 
            fallback={
               <SidebarItem icon="lock" label="Staff Management (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} isNested={true} />
            }
          >
            <SidebarItem icon="manage_accounts" label="Staff Management" to="/settings/staff" isCollapsed={isCollapsed} isNested={true} />
          </FeatureGate>
          <SidebarItem icon="description" label="Invoice Templates" to="/settings/templates" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="settings" label="All Settings" to="/settings" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        <FeatureGate 
          feature={FEATURE_KEYS.ADVANCED_ANALYTICS} 
          fallback={<SidebarItem icon="lock" label="Audit Logs (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} isNested={true} />}
        >
          <NavGroup title="Audit Logs" icon="receipt_long" isCollapsed={isCollapsed} searchQuery={searchQuery}>
            <SidebarItem icon="description" label="Audit Logs" to="/audit-logs" isCollapsed={isCollapsed} isNested={true} />
          </NavGroup>
        </FeatureGate>

        <FeatureGate 
          feature={FEATURE_KEYS.ADVANCED_ANALYTICS} 
          fallback={<SidebarItem icon="lock" label="Recycle Bin (Pro)" to="/billing-plan" isCollapsed={isCollapsed} isLocked={true} isNested={true} />}
        >
          <NavGroup title="Recycle Bin" icon="delete" isCollapsed={isCollapsed} searchQuery={searchQuery}>
            <SidebarItem icon="delete" label="Recycle Bin" to="/recycle-bin" isCollapsed={isCollapsed} isNested={true} />
          </NavGroup>
        </FeatureGate>

        <NavGroup title="Account & Support" icon="contact_support" isCollapsed={isCollapsed} searchQuery={searchQuery}>
          <SidebarItem icon="credit_score" label="Billing & Plan" to="/billing-plan" isCollapsed={isCollapsed} isNested={true} />
          <SidebarItem icon="contact_support" label="Help & Support" to="/support" isCollapsed={isCollapsed} isNested={true} />
        </NavGroup>

        {/* Custom Labels Section (Styled hashtag items) */}
        {!isCollapsed && !searchQuery && (
          <>
            <hr className="border-slate-100 dark:border-slate-800/60 mx-1 opacity-50" />
            <div className="space-y-1">
              <p className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Labels</p>
              
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer">
                <span className="text-[14px] font-black text-slate-400 dark:text-slate-600 font-mono tracking-tight select-none">#</span>
                <span className="text-xs font-semibold tracking-tight">Bug Reports</span>
              </div>
              
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer">
                <span className="text-[14px] font-black text-slate-400 dark:text-slate-600 font-mono tracking-tight select-none">#</span>
                <span className="text-xs font-semibold tracking-tight">Feature Requests</span>
              </div>
            </div>
          </>
        )}

        {/* Custom Team Section (Initials colored badges) */}
        {!isCollapsed && !searchQuery && (
          <>
            <hr className="border-slate-100 dark:border-slate-800/60 mx-1 opacity-50" />
            <div className="space-y-1 mt-2">
              <p className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Team</p>
              
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer">
                <div className="size-5 rounded-full bg-sky-500/10 text-sky-500 dark:bg-sky-500/20 dark:text-sky-400 flex items-center justify-center font-bold text-[9px]">
                  J
                </div>
                <span className="text-xs font-semibold">Joshua Wilson</span>
              </div>

              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer">
                <div className="size-5 rounded-full bg-fuchsia-500/10 text-fuchsia-500 dark:bg-fuchsia-500/20 dark:text-fuchsia-400 flex items-center justify-center font-bold text-[9px]">
                  S
                </div>
                <span className="text-xs font-semibold">Sarah Miller</span>
              </div>

              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer">
                <div className="size-5 rounded-full bg-amber-500/10 text-amber-500 dark:bg-amber-500/20 dark:text-amber-400 flex items-center justify-center font-bold text-[9px]">
                  M
                </div>
                <span className="text-xs font-semibold">Mike Jordan</span>
              </div>

              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-slate-500 hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer mt-2">
                <div className="size-5 rounded border border-dashed border-slate-350 dark:border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-400 dark:text-slate-500">
                  +
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-550 dark:text-slate-450">Invite Members</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modern User Profile & Upgrade Footer matching Mockup */}
      {isCollapsed ? (
        <div className="mt-auto border-t border-slate-200 dark:border-slate-800/80 p-3 flex justify-center flex-shrink-0">
          <NavLink
            to="/profile"
            className="size-8 rounded-full bg-primary/10 text-primary border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center font-bold text-xs hover:border-primary transition-all relative group flex-shrink-0"
          >
            {userImage ? (
              <img src={userImage} alt={userName} className="w-full h-full object-cover" />
            ) : (
              userInitial
            )}
            <div className="absolute left-12 top-1/2 -translate-y-1/2 z-50 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 pointer-events-none transition-all shadow-lg">
              {userName}
            </div>
          </NavLink>
        </div>
      ) : (
        <div className="mt-auto border-t border-slate-200 dark:border-slate-800/80 p-3 bg-slate-50/50 dark:bg-slate-900/50 flex-shrink-0">
          <div className="flex items-center gap-2.5 w-full">
            {/* Avatar */}
            <div className="size-8 rounded-full bg-primary/10 text-primary border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center font-bold text-xs flex-shrink-0">
              {userImage ? (
                <img src={userImage} alt={userName} className="w-full h-full object-cover" />
              ) : (
                userInitial
              )}
            </div>
            
            {/* User Details & Upgrade Gradient Badge */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-black text-slate-800 dark:text-slate-100 truncate max-w-[85px]" title={userName}>
                  {userName}
                </span>
                <NavLink 
                  to="/billing-plan"
                  className="bg-gradient-to-r from-primary to-violet-500 hover:opacity-90 hover:scale-105 active:scale-95 text-white font-black px-1.5 py-0.5 text-[8px] rounded uppercase tracking-wider scale-90 origin-left transition-all"
                >
                  Upgrade
                </NavLink>
              </div>
              <span className="text-[9.5px] font-medium text-slate-500 truncate" title={userEmail}>
                {userEmail}
              </span>
            </div>

            {/* Support/Settings Icon */}
            <NavLink 
              to="/profile"
              className="size-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-350 flex-shrink-0 transition-colors"
              title="Profile Settings"
            >
              <span className="material-symbols-outlined text-[17px] font-bold">
                settings
              </span>
            </NavLink>
          </div>
        </div>
      )}

      <CreateCompanyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </aside>
  );
};

export default Sidebar;

