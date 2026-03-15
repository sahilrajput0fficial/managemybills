import React from 'react';

const Modal = ({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-md', className = '' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[4px]" onClick={onClose} />
      <div className={`bg-white dark:bg-slate-900 w-full ${maxWidth} p-8 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-300 z-[110] max-h-[90vh] overflow-y-auto relative ${className}`}>
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all group"
        >
          <span className="material-symbols-outlined text-[22px] font-bold group-hover:rotate-90 transition-transform duration-300">close</span>
        </button>

        {title && <div className="font-extrabold text-xl mb-6 pr-12 text-slate-900 dark:text-slate-100">{title}</div>}
        <div className="mb-8">{children}</div>
        {footer && <div className="flex gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
