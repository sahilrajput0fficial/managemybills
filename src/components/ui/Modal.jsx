import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

const Modal = ({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-md', className = '' }) => {
  // Prevent scrolling on the body when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Backdrop with enhanced blur and dark overlay */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-all duration-500 animate-in fade-in" 
        onClick={onClose} 
      />
      
      {/* Modal Content container with scale animation */}
      <div className={`bg-white dark:bg-slate-900 w-full ${maxWidth} p-8 rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 slide-in-from-bottom-5 duration-300 z-[10000] max-h-[92vh] overflow-y-auto relative custom-scrollbar ${className}`}>
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all group"
        >
          <span className="material-symbols-outlined text-[22px] font-bold group-hover:rotate-90 transition-transform duration-300">close</span>
        </button>

        {title && <div className="font-extrabold text-xl mb-6 pr-12 text-slate-900 dark:text-slate-100 tracking-tight">{title}</div>}
        <div className="relative">{children}</div>
        {footer && <div className="flex gap-4 pt-6 mt-8 border-t border-slate-100 dark:border-slate-800">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
