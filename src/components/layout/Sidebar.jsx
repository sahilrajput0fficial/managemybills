import { NavLink, useLocation } from 'react-router-dom';
import React, { useState, useEffect } from 'react';

const SidebarItem = ({ icon, label, to = "#", isCollapsed = false }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative flex items-center">
      <NavLink
        to={to}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={({ isActive }) => `flex items-center gap-3 rounded-lg transition-all duration-300 w-full ${isCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-1.5'
          } ${isActive
            ? 'bg-primary text-white shadow-sm shadow-primary/20 font-bold'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
      >
        {({ isActive }) => (
          <>
            <span className={`material-symbols-outlined text-[20px] ${isActive ? 'fill-current' : ''}`}
              style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
              {icon}
            </span>
            {!isCollapsed && <span className="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>}
          </>
        )}
      </NavLink>

      {/* Tooltip for collapsed state */}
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

  // Auto-expand if a child route is active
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
        className="w-full flex items-center justify-between px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 hover:text-slate-600 dark:hover:text-slate-200 transition-colors group"
      >
        <span>{title}</span>
        <span className={`material-symbols-outlined text-xs transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>
      <div className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
        {children}
      </div>
    </div>
  );
};

const Sidebar = ({ isCollapsed, onToggle }) => {
  return (
    <aside
      className={`h-full bg-white dark:bg-slate-900 border-r border-slate-300 dark:border-slate-700 flex flex-col flex-shrink-0 relative transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-[240px]'
        }`}
    >
      {/* Brand */}
      <div className="flex h-16 items-center border-b border-slate-300 dark:border-slate-700 px-4 overflow-hidden flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800">
            <span className="material-symbols-outlined text-slate-600 dark:text-slate-400 text-[20px]">payments</span>
          </div>
          {!isCollapsed && (
            <div className="flex flex-col overflow-hidden">
              <h2 className="text-sm font-bold leading-tight truncate text-slate-900 dark:text-white">NowBilling24</h2>
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Workspace</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-4 overflow-x-hidden custom-scrollbar">
        <NavGroup title="Overview" isCollapsed={isCollapsed}>
          <SidebarItem icon="dashboard" label="Dashboard" to="/" isCollapsed={isCollapsed} />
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
          <SidebarItem icon="menu_book" label="Vendor Ledger" to="/purchase/vendor-ledger" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Inventory" isCollapsed={isCollapsed}>
          <SidebarItem icon="inventory_2" label="Items" to="/inventory/items" isCollapsed={isCollapsed} />
          <SidebarItem icon="category" label="Categories" to="/inventory/categories" isCollapsed={isCollapsed} />
          <SidebarItem icon="branding_watermark" label="Brands" to="/inventory/brands" isCollapsed={isCollapsed} />
          <SidebarItem icon="layers" label="Models" to="/inventory/models" isCollapsed={isCollapsed} />
          <SidebarItem icon="straighten" label="Units" to="/inventory/units" isCollapsed={isCollapsed} />
          <SidebarItem icon="warehouse" label="Godown / Warehouse" to="/inventory/warehouses" isCollapsed={isCollapsed} />
          <SidebarItem icon="move_item" label="Stock Transfer" to="/inventory/transfers" isCollapsed={isCollapsed} />
          <SidebarItem icon="settings_suggest" label="Stock Adjustment" to="/inventory/adjustments" isCollapsed={isCollapsed} />
          <SidebarItem icon="notification_important" label="Low Stock Alert" to="/inventory/low-stock" isCollapsed={isCollapsed} />
        </NavGroup>



        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Accounts" isCollapsed={isCollapsed}>
          <SidebarItem icon="account_balance" label="Bank Accounts" isCollapsed={isCollapsed} />
          <SidebarItem icon="trending_down" label="Expenses" isCollapsed={isCollapsed} />
          <SidebarItem icon="trending_up" label="Income" isCollapsed={isCollapsed} />
        </NavGroup>

        <hr className="border-slate-100 dark:border-slate-800 mx-1 opacity-50" />

        <NavGroup title="Settings" isCollapsed={isCollapsed}>
          <SidebarItem icon="workspaces" label="Workspace" isCollapsed={isCollapsed} />
          <SidebarItem icon="manage_accounts" label="Users" isCollapsed={isCollapsed} />
          <SidebarItem icon="credit_card" label="Billing" isCollapsed={isCollapsed} />
          <SidebarItem icon="settings" label="Settings" isCollapsed={isCollapsed} />
        </NavGroup>
      </div>

      {/* Sidebar Bottom Content */}
      <div className="mt-auto flex flex-col items-center gap-2 p-3 pb-4">
        {/* Toggle Sidebar Button */}
        <button
          onClick={onToggle}
          className="flex h-10 w-full items-center justify-center border-t border-slate-200 dark:border-slate-800 mt-2 pt-2 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <span className={`material-symbols-outlined transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}>
            keyboard_double_arrow_left
          </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
