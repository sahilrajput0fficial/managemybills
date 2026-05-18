import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectActiveCompany } from '../../store/slices/companySlice';
import { logout } from '../../store/slices/authSlice';

import Dropdown from '../ui/Dropdown';

const Header = ({ onMenuToggle, isCollapsed, onToggle }) => {
  const activeCompany = useSelector(selectActiveCompany);
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  const profileMenuItems = [
    { 
      label: 'My profile', 
      icon: 'person', 
      onClick: () => navigate('/profile') 
    },
    { 
      label: 'My companies', 
      icon: 'corporate_fare', 
      onClick: () => navigate('/settings/workspace') 
    },
    { 
      label: 'Settings', 
      icon: 'settings', 
      onClick: () => navigate('/settings') 
    },
    { 
      label: 'Logout', 
      icon: 'logout', 
      variant: 'danger', 
      onClick: handleLogout 
    }
  ];

  const userName = user?.name || 'User';
  const userInitial = userName.charAt(0).toUpperCase();
  const userImage =  user?.avatarUrl || null;
  const [imageError, setImageError] = React.useState(false);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900 z-10 flex-shrink-0">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* Mobile Menu Button - Only visible on small screens */}
        <button 
          onClick={onMenuToggle}
          className="md:hidden flex size-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
        >
          <span className="material-symbols-outlined text-slate-600 dark:text-slate-400">menu</span>
        </button>

        {/* Desktop Sidebar Collapse Button */}
        <button
          onClick={onToggle}
          className="hidden md:flex size-9 items-center justify-center rounded-lg bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800/80 text-slate-500 hover:text-primary dark:hover:text-slate-400 transition-all flex-shrink-0"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <span className="material-symbols-outlined text-[19px] font-bold">
            {isCollapsed ? 'menu' : 'menu_open'}
          </span>
        </button>

        {/* Search - Visible on desktop */}
        <div className="hidden md:flex items-center relative w-64">
          <span className="material-symbols-outlined absolute left-3 text-slate-400 text-xl">search</span>
          <input 
            className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#372fa2]/10 focus:border-[#372fa2] dark:bg-slate-800 dark:border-slate-700 dark:text-white placeholder:text-slate-400 outline-none transition-all" 
            placeholder="Search records..." 
            type="text"
          />
        </div>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <button className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400 flex-shrink-0" title="Help">
          <span className="material-symbols-outlined">help</span>
        </button>
        <button className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400 relative flex-shrink-0" title="Notifications">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2.5 right-2.5 size-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900"></span>
        </button>
        
        <div className="pl-3 border-l border-slate-200 dark:border-slate-700 ml-1 flex-shrink-0">
          <Dropdown
            align="right"
            trigger={
              <div className="flex items-center gap-3 cursor-pointer group flex-shrink-0">
                <div className="hidden sm:flex flex-col items-end leading-tight flex-shrink-0">
                  <span className="text-xs font-black text-slate-900 dark:text-white">{userName}</span>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{user?.email}</span>
                </div>
                <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700 transition-all group-hover:border-primary flex-shrink-0">
                  <div className="h-full w-full flex items-center justify-center bg-primary/10 text-primary font-black text-xs">
                    {userImage && !imageError ? (
                      <img 
                        src={userImage} 
                        alt={userName} 
                        className="w-full h-full object-cover" 
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      userInitial
                    )}
                  </div>
                </div>
              </div>
            }
            items={profileMenuItems}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
