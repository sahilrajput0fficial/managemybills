import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from "../../../components/ui/Table";
import Badge from "../../../components/ui/Badge";
import Checkbox from "../../../components/ui/Checkbox";
import EmptyState from "../../../components/ui/EmptyState";
import Button from "../../../components/ui/Button";
import Dropdown from "../../../components/ui/Dropdown";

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

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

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
      )}
    </div>
  );
};

export default PartiesTable;



