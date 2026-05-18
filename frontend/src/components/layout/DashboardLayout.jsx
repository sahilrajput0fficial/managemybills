import React, { useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileBottomNav from './MobileBottomNav';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const DashboardLayout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen w-full bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 overflow-hidden font-display transition-colors duration-300 flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar (Left) */}
        <div className={`hidden md:block h-full transition-all duration-300 ${isSidebarCollapsed ? 'w-16' : 'w-[240px]'}`}>
          <Sidebar isCollapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
        </div>

        {/* Mobile Drawer (Overlay) */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[100] flex md:hidden">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300" 
              onClick={toggleMobileMenu}
            />
            {/* Drawer */}
            <aside className="relative flex h-full w-4/5 max-w-xs flex-col bg-white shadow-2xl dark:bg-slate-900 transition-transform duration-300 transform translate-x-0">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-6 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800">
                    <span className="material-symbols-outlined text-slate-600 dark:text-slate-400">person</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.name || 'User'}</p>
                    <p className="text-xs text-slate-500">Premium Account</p>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                <Sidebar isCollapsed={false} onToggle={toggleMobileMenu} />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 p-4">
                <button onClick={handleLogout} className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50 transition-colors">
                  <span className="material-symbols-outlined">logout</span>
                  <span className="text-sm font-bold">Log out</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area (Right) */}
        <div className="flex flex-col flex-1 min-w-0 h-full relative overflow-hidden">
          <Header 
            onMenuToggle={toggleMobileMenu} 
            isCollapsed={isSidebarCollapsed} 
            onToggle={toggleSidebar} 
          />
          
          <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-3 sm:p-6 transition-colors duration-300 custom-scrollbar">
            <div className="max-w-7xl mx-auto min-h-full">
              {children || <Outlet />}
            </div>
          </main>

          {/* Mobile Bottom Nav */}
          <MobileBottomNav />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
