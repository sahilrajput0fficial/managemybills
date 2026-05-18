import React from 'react';
import { motion } from 'framer-motion';

const ProfileTabs = ({ activeTab, onTabChange, partyType = 'Customer' }) => {
  const baseTabs = ['Overview', 'Transactions', 'Ledger', 'Finance'];
  const extraTabs = partyType === 'Customer' ? ['Orders', 'Estimates'] : ['Bills'];
  const tabs = [...baseTabs, ...extraTabs];

  return (
    <div className="flex items-center border-b border-slate-100 dark:border-slate-800 w-full mb-8 overflow-x-auto custom-scrollbar scrollbar-none whitespace-nowrap">
      <div className="flex gap-6 sm:gap-8 pb-px">
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          
          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`relative py-4 text-[13px] font-semibold transition-colors duration-200
                ${isActive ? 'text-primary' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}
              `}
            >
              <span className="relative z-10">{tab}</span>
              {isActive && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                  style={{ boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)' }}
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileTabs;



