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
      // Ignore inner scroll if needed, but for simplicity we close on any major scroll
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
      
      let top = rect.bottom + window.scrollY + 8; // 8px gap
      
      // If menu would overflow the bottom of the viewport, render it above the trigger
      if (rect.bottom + menuHeight + 16 > window.innerHeight && rect.top > menuHeight + 16) {
        top = rect.top - menuHeight + window.scrollY - 8; // 8px gap above
      }
      
      let left = rect.left + window.scrollX;
      
      if (align === 'right') {
        left = rect.right - menuWidth + window.scrollX;
      } else if (align === 'center') {
        left = rect.left + (rect.width / 2) - (menuWidth / 2) + window.scrollX;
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
      className={`absolute z-[99999] w-56 rounded-xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-1 animate-in fade-in zoom-in-95 duration-100`}
    >
      {items.map((item, index) => (
        <button
          key={index}
          onClick={(e) => {
            e.stopPropagation();
            item.onClick?.();
            setIsOpen(false);
          }}
          className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 transition-colors ${
            item.variant === 'danger' 
              ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20' 
              : item.variant === 'warning'
                ? 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
          }`}
        >
          {item.icon && (
            <span className="material-symbols-outlined text-lg opacity-70">
              {item.icon}
            </span>
          )}
          <span className="font-medium">{item.label}</span>
        </button>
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
