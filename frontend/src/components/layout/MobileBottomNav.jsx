import { NavLink } from 'react-router-dom';

const MobileNavItem = ({ icon, label, to = "#" }) => {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => `flex flex-col items-center gap-1 transition-colors ${
        isActive ? 'text-primary' : 'text-slate-400 dark:text-slate-600 hover:text-slate-600'
      }`}
    >
      {({ isActive }) => (
        <>
          <span className={`material-symbols-outlined text-[24px] ${isActive ? 'fill-current' : ''}`}
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
            {icon}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
        </>
      )}
    </NavLink>
  );
};

const MobileBottomNav = () => {
  return (
    <nav className="md:hidden sticky bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white py-2 dark:border-slate-700 dark:bg-slate-900 px-2 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] mobile-bottom-nav">
      <MobileNavItem icon="home" label="Home" to="/dashboard" />
      <MobileNavItem icon="description" label="Invoices" to="/sales/invoices" />
      <MobileNavItem icon="group" label="Clients" to="/parties/customers" />
      <MobileNavItem icon="person" label="Profile" to="/profile" />
    </nav>
  );
};

export default MobileBottomNav;
