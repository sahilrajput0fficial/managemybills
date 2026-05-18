import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from "../../../components/ui/Table";
import Badge from "../../../components/ui/Badge";
import Checkbox from "../../../components/ui/Checkbox";
import EmptyState from "../../../components/ui/EmptyState";
import Button from "../../../components/ui/Button";
import Dropdown from "../../../components/ui/Dropdown";


import formatCurrency from "../../../utils/formatCurrency"
const PartiesTable = ({ 
  columns, 
  data, 
  selectedItems = [], 
  onSelectionChange, 
  onToggleAll, 
  emptyStateTitle, 
  emptyStateDescription,
  onAddClick,
  totals,
  selectable = true,
  loading = false
}) => {
  const isAllSelected = !loading && data.length > 0 && selectedItems.length === data.length;

  return (
    <div className="overflow-x-auto relative min-h-[200px]">
      {loading ? (
        <div className="flex flex-col justify-center items-center w-full py-20 bg-white/50 dark:bg-slate-800/50 backdrop-blur-[2px] transition-all">
          <div className="size-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 animate-pulse">Syncing Data...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="flex justify-center items-center w-full py-12">
          <EmptyState
            icon="group"
            title={emptyStateTitle}
            description={emptyStateDescription}
            onAction={onAddClick}
            actionLabel="Add New Party"
          />
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Table className="border-none rounded-none w-full opacity-100 transition-opacity duration-300">
              <THead shadow={false}>
                <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                  {selectable && (
                    <TH className="w-12 px-6">
                      <Checkbox
                        id="select-all"
                        checked={isAllSelected}
                        onChange={onToggleAll}
                      />
                    </TH>
                  )}
                  {columns.map((col, idx) => (
                    <TH key={idx} className={`px-6 text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 ${col.align === 'right' ? 'text-right' : 'text-left'} whitespace-nowrap`}>
                      {col.header}
                    </TH>
                  ))}
                </TR>
              </THead>
              <TBody>
                {data.map((item) => {
                  const isSelected = selectedItems.includes(item.id);
                  return (
                    <TR
                      key={item.id}
                      className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''}`}
                    >
                      {selectable && (
                        <TD className="px-6 py-4">
                          <Checkbox
                            id={`select-${item.id}`}
                            checked={isSelected}
                            onChange={() => onSelectionChange(item.id)}
                          />
                        </TD>
                      )}
                      {columns.map((col, idx) => (
                        <TD key={idx} className={`px-6 py-4 ${col.align === 'right' ? 'text-right' : 'text-left'} whitespace-nowrap`}>
                          {col.render ? col.render(item) : (
                            <div className={`${col.bold ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'} text-sm`}>
                              {col.price ? formatCurrency(item[col.key]) : item[col.key]}
                            </div>
                          )}
                        </TD>
                      ))}
                    </TR>
                  );
                })}
                {/* Total Row if applicable */}
                {totals && (
                  <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700">
                    <TD className="px-6 py-4" colSpan={columns.findIndex(c => c.price) + (selectable ? 1 : 0)}>Total</TD>
                    {columns.map((col, idx) => {
                      if (idx < columns.findIndex(c => c.price)) return null;
                      if (col.price && totals[col.key] !== undefined) {
                        return (
                          <TD key={idx} className="px-6 py-4 text-right text-primary font-black">
                            {formatCurrency(totals[col.key])}
                          </TD>
                        );
                      }
                      if (idx === columns.length - 1) return <TD key={idx} className="px-6 py-4" colSpan={1}></TD>;
                      return <TD key={idx} className="px-6 py-4"></TD>;
                    }).filter(Boolean)}
                  </TR>
                )}
              </TBody>
            </Table>
          </div>

          {/* Mobile Card-Based Grid View */}
          <div className="block md:hidden space-y-4 p-4 bg-slate-50/30 dark:bg-slate-900/20">
            {data.map((item) => {
              const isSelected = selectedItems.includes(item.id);

              // Extract specific structural columns safely
              const nameCol = columns.find(c => c.key === 'name' || c.bold) || columns[0];
              const statusCol = columns.find(c => c.key === 'status');
              const actionCol = columns.find(c => c.header === 'Action' || c.key === 'action' || (c.align === 'right' && c.render));

              // Filter remaining detailed columns
              const detailCols = columns.filter(c =>
                c !== nameCol &&
                c !== statusCol &&
                c !== actionCol
              );

              return (
                <div
                  key={item.id}
                  className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 p-5 shadow-sm transition-all duration-200 relative overflow-hidden flex flex-col gap-3.5 ${
                    isSelected ? 'ring-2 ring-primary bg-primary/5 dark:bg-primary/10' : ''
                  }`}
                >
                  {/* Top Bar: Checkbox + Name and Status + Action dropdown */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {selectable && (
                        <Checkbox
                          id={`select-mobile-${item.id}`}
                          checked={isSelected}
                          onChange={() => onSelectionChange(item.id)}
                        />
                      )}
                      <div>
                        <h4 className="font-black text-slate-800 dark:text-slate-100 text-base leading-snug">
                          {nameCol.render ? nameCol.render(item) : item[nameCol.key]}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {statusCol && (
                        statusCol.render ? statusCol.render(item) : (
                          <Badge variant={item[statusCol.key] === 'Active' ? 'success' : 'default'}>
                            {item[statusCol.key]}
                          </Badge>
                        )
                      )}
                      {actionCol && actionCol.render && actionCol.render(item)}
                    </div>
                  </div>

                  {/* Mid Bar Detail Info Grid */}
                  <div className="grid grid-cols-2 gap-3.5 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                    {detailCols.map((col, idx) => {
                      const val = col.render ? col.render(item) : (
                        col.price ? formatCurrency(item[col.key]) : item[col.key]
                      );

                      const isBalance = col.key === 'balance' || col.header?.toLowerCase().includes('balance');
                      const balanceValue = parseFloat(item[col.key] || 0);
                      const balanceColor = isBalance
                        ? (balanceValue > 0 ? 'text-amber-600 dark:text-amber-400 font-extrabold' : (balanceValue < 0 ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-900 dark:text-white font-bold'))
                        : 'text-slate-900 dark:text-white font-bold';

                      return (
                        <div key={idx} className="flex flex-col">
                          <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">
                            {col.header}
                          </span>
                          <span className={`text-xs dark:text-slate-300 leading-normal ${balanceColor}`}>
                            {val}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Mobile Totals Summary Card */}
            {totals && (
              <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 mt-4 space-y-3.5">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 pb-1.5 border-b border-slate-200 dark:border-slate-800">
                  Summary Totals
                </div>
                {columns.map((col, idx) => {
                  if (col.price && totals[col.key] !== undefined) {
                    return (
                      <div key={idx} className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        <span>Total {col.header}</span>
                        <span className="text-sm font-black text-primary">{formatCurrency(totals[col.key])}</span>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PartiesTable;



