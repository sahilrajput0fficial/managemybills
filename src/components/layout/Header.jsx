import React from 'react';

const Header = ({ onMenuToggle }) => {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900 z-10 flex-shrink-0">
      <div className="flex items-center gap-6 flex-1">
        {/* Mobile Menu Button - Only visible on small screens */}
        <button 
          onClick={onMenuToggle}
          className="md:hidden flex size-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span className="material-symbols-outlined text-slate-600 dark:text-slate-400">menu</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex size-8 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800">
            <span className="material-symbols-outlined text-slate-600 dark:text-slate-400 text-[20px]">payments</span>
          </div>
          <div className="flex flex-col">
            <h2 className="text-sm font-bold leading-tight text-slate-900 dark:text-white">NowBilling24</h2>
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Workspace</span>
          </div>
        </div>

        {/* Search - Visible on desktop */}
        <div className="hidden md:flex items-center relative w-64 ml-4">
          <span className="material-symbols-outlined absolute left-3 text-slate-400 text-xl">search</span>
          <input 
            className="w-full h-9 rounded-lg border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:bg-slate-800 dark:border-slate-700 dark:text-white placeholder:text-slate-400 outline-none transition-all" 
            placeholder="Search..." 
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <button className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
          <span className="material-symbols-outlined">help</span>
        </button>
        
        <div className="ml-2 h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300 dark:border-slate-700 cursor-pointer group">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAHQIt7bFdKXljy9HHC1fjfV9YWn-djNWyFhzrxs_NzUnIMDedFVbqVLqJayF8hq_O6CdZIKXl5fHdmjbDHUEIkKYfqLDjNl3yCs0Yj88bV1D_4fn1N9tHdNc32Cvg0mklIqDzSmHNWNZ3Zq-Uc5Wa6tGaY5W_EY30GViTeiDYI27w7fhlFL0W8JfVroHJ5pTN4-KaZIvzPS1RdNyQFJuyQGVCSM2f9XZTMBuSy8RYOkivbbkmexAHS425APeN2xLuoGetHwToum5A" 
            alt="Profile" 
            className="h-full w-full object-cover transition-transform group-hover:scale-110"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
