import React from 'react';
import Button from './Button';
import FeatureGate from '../FeatureGate';

/**
 * BulkActionBar — Floating action bar that appears when items are selected.
 * 
 * Action items can optionally define a `feature` property.
 * If a feature key is provided and the user lacks access:
 *   - The button is rendered in "lock" mode (greyed out, redirects to /billing-plan on click)
 * If no feature key is provided:
 *   - The button is always visible and clickable (treat as a free action)
 * 
 * @param {number}   props.selectedCount - Number of items currently selected
 * @param {Function} props.onClear       - Clears the selection
 * @param {Array}    props.actions       - Array of { label, icon, variant?, feature?, onClick }
 * @param {boolean}  [props.isVisible]   - Force visibility override
 */
const BulkActionBar = ({ selectedCount, onClear, actions, isVisible }) => {
    if (!isVisible && selectedCount === 0) return null;

    return (
        <div
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 transform ${
                selectedCount > 0 ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
            }`}
        >
            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-3 shadow-2xl flex items-center gap-6 backdrop-blur-md bg-opacity-95 ring-1 ring-white/10">
                {/* Selection count + clear */}
                <div className="flex items-center gap-3 pr-6 border-r border-slate-800">
                    <div className="size-6 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-[11px] font-black text-white">{selectedCount}</span>
                    </div>
                    <p className="text-xs font-bold text-white tracking-tight">Items Selected</p>
                    <button
                        onClick={onClear}
                        className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors ml-2"
                    >
                        Clear
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                    {actions.map((action, index) => {
                        const button = (
                            <Button
                                key={index}
                                variant={action.variant || 'secondary'}
                                className="h-9 px-4 text-xs font-bold bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
                                onClick={action.onClick}
                            >
                                <span className="material-symbols-outlined text-[18px] mr-2">{action.icon}</span>
                                {action.label}
                            </Button>
                        );

                        // If an action has a feature key, wrap it in a FeatureGate in lock mode.
                        // If no feature key, render the button freely (it's an unprotected action).
                        if (action.feature) {
                            return (
                                <FeatureGate key={index} feature={action.feature} mode="lock">
                                    {button}
                                </FeatureGate>
                            );
                        }

                        return button;
                    })}
                </div>

                {/* Close / Clear */}
                <button
                    onClick={onClear}
                    className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-500 hover:text-white transition-all ml-2"
                >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
            </div>
        </div>
    );
};

export default BulkActionBar;
