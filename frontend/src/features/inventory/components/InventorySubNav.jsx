import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { label: 'Items', to: '/inventory/items', icon: 'inventory_2' },
  { label: 'Categories', to: '/inventory/categories', icon: 'category' },
  { label: 'Brands', to: '/inventory/brands', icon: 'branding_watermark' },
  { label: 'Models', to: '/inventory/models', icon: 'layers' },
  { label: 'Units', to: '/inventory/units', icon: 'straighten' },
  { label: 'Godowns', to: '/inventory/warehouses', icon: 'warehouse' },
  { label: 'Transfer', to: '/inventory/transfers', icon: 'move_item' },
  { label: 'Adjustment', to: '/inventory/adjustments', icon: 'settings_suggest' },
  { label: 'Alerts', to: '/inventory/low-stock', icon: 'notification_important' },
];

const InventorySubNav = () => {
  return (
    <div className="top-2 z-30 mb-8 py-2 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-sm -mx-6 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-2xl shadow-xl shadow-slate-200/10 dark:shadow-slate-950/20 px-2 py-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `
                flex items-center gap-2.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 whitespace-nowrap
                ${isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-[1.02]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }
              `}
            >
              <span className="material-symbols-outlined text-[18px] transition-transform duration-300 group-hover:scale-110">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InventorySubNav;



