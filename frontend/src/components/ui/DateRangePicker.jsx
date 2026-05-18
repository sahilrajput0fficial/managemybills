import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { RangeCalendar } from './calendar-rac';
import Button from './Button';
import {
  parseDate,
  getLocalTimeZone,
  isSameDay
} from '@internationalized/date';
import formatDateForDisplay from '@/utils/formatDate';

const DateRangePicker = ({
  value,
  onChange = () => {},
  placeholder = "Select date range"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const popoverRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const [localValue, setLocalValue] = useState({
    start: null,
    end: null
  });

  const handleToggle = () => setIsOpen(prev => !prev);

  const toCalendarDate = (isoString) => {
    if (!isoString) return null;
    try {
      return parseDate(isoString.split('T')[0]);
    } catch {
      return null;
    }
  };

  // Sync local state when opened
  useEffect(() => {
    if (isOpen) {
      setLocalValue({
        start: toCalendarDate(value?.start),
        end: toCalendarDate(value?.end)
      });
      updatePosition();
    }
  }, [isOpen, value]);

  // Update position
  const updatePosition = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY + 6,
        left: rect.left + window.scrollX
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      window.addEventListener('scroll', updatePosition);
      window.addEventListener('resize', updatePosition);
    }

    return () => {
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target) &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Display text safely
  const displayText =
    value?.start || value?.end
      ? `${formatDateForDisplay(value?.start)}${
          value?.start &&
          value?.end &&
          !isSameDay(
            parseDate(value.start.split('T')[0]),
            parseDate(value.end.split('T')[0])
          )
            ? ` - ${formatDateForDisplay(value.end)}`
            : ''
        }`
      : placeholder;

  const handleApply = () => {
    if (localValue.start && localValue.end) {
      onChange({
        start: localValue.start
          .toDate(getLocalTimeZone())
          .toISOString(),
        end: localValue.end
          .toDate(getLocalTimeZone())
          .toISOString()
      });
    }
    setIsOpen(false);
  };

  const handleClear = () => {
    setLocalValue({ start: null, end: null });
    onChange({ start: '', end: '' });
    setIsOpen(false);
  };

  const popoverContent = (
    <div
      ref={popoverRef}
      style={{
        top: coords.top,
        left: coords.left,
        width: '250px'
      }}
      className="fixed z-[9999] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-xl p-3"
    >
      <div className="flex flex-col gap-2">
        <RangeCalendar
          aria-label="Date range"
          value={localValue.start && localValue.end ? localValue : null}
          onChange={setLocalValue}
          autoFocus
          className="scale-90 origin-top-left"
        />

        <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear
          </Button>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleApply}
              disabled={!localValue.start || !localValue.end}
            >
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative w-full sm:w-auto" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-primary transition-all text-left w-full sm:w-auto sm:min-w-[200px] shadow-sm"
      >
        <span className="material-symbols-outlined text-slate-400 text-[18px]">
          calendar_month
        </span>

        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
          {displayText}
        </span>
      </button>

      {isOpen && createPortal(popoverContent, document.body)}
    </div>
  );
};

export default DateRangePicker;