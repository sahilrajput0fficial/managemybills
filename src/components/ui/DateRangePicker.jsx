import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { RangeCalendar } from './calendar-rac';
import Button from './Button';
import { parseDate, getLocalTimeZone, today, isSameDay } from '@internationalized/date';

const DateRangePicker = ({ value, onChange = () => {}, placeholder = "Select date range" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const popoverRef = useRef(null);
    const [coords, setCoords] = useState({ top: 0, left: 0 });

    // Local state for the calendar to ensure smooth navigation even during partial selections
    const [localValue, setLocalValue] = useState({
        start: null,
        end: null
    });

    const handleToggle = () => setIsOpen(!isOpen);

    const toCalendarDate = (isoString) => {
        if (!isoString) return null;
        try {
            return parseDate(isoString.split('T')[0]);
        } catch (e) {
            return null;
        }
    };

    // Initialize/Sync local state when popover opens or prop value changes
    useEffect(() => {
        if (isOpen) {
            setLocalValue({
                start: toCalendarDate(value?.start),
                end: toCalendarDate(value?.end)
            });
            
            const rect = containerRef.current.getBoundingClientRect();
            setCoords({
                top: rect.bottom + window.scrollY + 8,
                left: rect.left + window.scrollX
            });
        }
    }, [isOpen, value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target) &&
                popoverRef.current && !popoverRef.current.contains(event.target)) {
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

    const formatDateForDisplay = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch (e) {
            return dateStr;
        }
    };

    const displayText = value?.start || value?.end 
        ? `${formatDateForDisplay(value.start)}${value.end && !isSameDay(parseDate(value.start.split('T')[0]), parseDate(value.end.split('T')[0])) ? ` - ${formatDateForDisplay(value.end)}` : ''}`
        : placeholder;

    const handleApply = () => {
        if (localValue.start && localValue.end && typeof onChange === 'function') {
            onChange({
                start: localValue.start.toString(),
                end: localValue.end.toString()
            });
        }
        setIsOpen(false);
    };

    const handleClear = () => {
        setLocalValue({ start: null, end: null });
        if (typeof onChange === 'function') {
            onChange({ start: '', end: '' });
        }
        setIsOpen(false);
    };

    const popoverContent = (
        <div
            ref={popoverRef}
            style={{ 
                top: coords.top, 
                left: coords.left,
                minWidth: '320px'
            }}
            className="fixed z-[9999] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-3xl p-5 animate-in fade-in zoom-in-95 duration-200"
        >
            <div className="flex flex-col gap-4">
                <RangeCalendar
                    aria-label="Date range"
                    value={localValue.start ? localValue : null}
                    onChange={setLocalValue}
                    autoFocus
                />
                
                <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
                    <Button variant="ghost" size="sm" onClick={handleClear} className="text-slate-500 hover:text-slate-900">
                        Clear
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                        <Button 
                            variant="primary" 
                            size="sm" 
                            onClick={handleApply}
                            disabled={!localValue.start || !localValue.end}
                        >
                            Apply Range
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={handleToggle}
                className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-primary transition-all text-left min-w-[240px] shadow-sm group"
            >
                <div className="p-1.5 bg-slate-50 dark:bg-slate-700 rounded-lg group-hover:bg-primary/10 transition-colors">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors text-[20px]">calendar_month</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date Range</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate leading-tight">
                        {displayText}
                    </span>
                </div>

            </button>

            {isOpen && createPortal(popoverContent, document.body)}
        </div>
    );
};

export default DateRangePicker;

