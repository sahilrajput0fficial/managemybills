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
      const menuWidth = 192; // 48 * 4 for w-48 (Tailwind standard)
      const top = rect.bottom + window.scrollY; // Removed mt-2 since we can position it directly
      
      let left = rect.left + window.scrollX;
      
      if (align === 'right') {
        left = rect.right - menuWidth + window.scrollX;
      } else if (align === 'center') {
        left = rect.left + (rect.width / 2) - (menuWidth / 2) + window.scrollX;
      }
      
      setCoords({ top, left });
    }
  }, [isOpen, align]);

  const dropDownContent = (
    <div 
      ref={menuRef}
      style={{ top: coords.top, left: coords.left }}
      className={`absolute z-[99999] mt-2 w-48 rounded-xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-1 animate-in fade-in zoom-in-95 duration-100`}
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
