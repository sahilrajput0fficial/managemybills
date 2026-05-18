import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const Dropdown = ({ trigger, items, align = 'right' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        (!menuRef.current || !menuRef.current.contains(event.target))
      ) {
        setIsOpen(false);
      }
    };
    
    // Auto-close on scroll to ensure the floating element doesn't detach from trigger
    const handleScroll = (e) => {
      // Don't close if scrolling inside the menu itself
      if (menuRef.current && menuRef.current.contains(e.target)) {
        return;
      }
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScroll, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const menuWidth = 224; // 224px for w-56
      const menuHeight = items.length * 40 + 16; // approx height
      
      let top = rect.bottom + 8; // 8px gap
      
      // If menu would overflow the bottom of the viewport, render it above the trigger
      const estimatedHeight = Math.min(items.length * 40 + 16, 350);
      if (rect.bottom + estimatedHeight + 16 > window.innerHeight && rect.top > estimatedHeight + 16) {
        top = rect.top - estimatedHeight - 8; // 8px gap above
      }
      
      let left = rect.left;
      
      if (align === 'right') {
        left = rect.right - menuWidth;
      } else if (align === 'center') {
        left = rect.left + (rect.width / 2) - (menuWidth / 2);
      }
      
      // Ensure the menu doesn't overflow horizontally
      if (left + menuWidth > window.innerWidth) {
        left = window.innerWidth - menuWidth - 16;
      }
      if (left < 0) {
        left = 16;
      }
      
      setCoords({ top, left });
    }
  }, [isOpen, align, items.length]);

  const dropDownContent = (
    <div 
      ref={menuRef}
      style={{ top: coords.top, left: coords.left }}
      className={`fixed z-[99999] w-56 max-h-[350px] overflow-y-auto rounded-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-xl border border-slate-200/80 dark:border-slate-800/80 py-1 animate-in fade-in zoom-in-95 duration-100 custom-scrollbar-sm`}
    >
      {items.map((item, index) => (
        item.divider ? (
          <div key={`divider-${index}`} className="my-1 border-t border-slate-100 dark:border-slate-700/50" />
        ) : (
          <button
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              item.onClick?.();
              setIsOpen(false);
            }}
            className={`w-full text-left px-4 py-2 text-[11px] font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
              item.variant === 'danger' 
                ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20' 
                : item.variant === 'warning'
                  ? 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                  : item.variant === 'success'
                    ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            }`}
          >
            {item.icon && (
              <span className="material-symbols-outlined text-base opacity-70">
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
          </button>
        )
      ))}
    </div>
  );

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && typeof window !== 'undefined' && createPortal(dropDownContent, document.body)}
    </div>
  );
};

export default Dropdown;
