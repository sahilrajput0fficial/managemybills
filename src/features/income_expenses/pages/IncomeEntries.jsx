import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import { fetchEntries, deleteEntry } from '../../../store/slices/incomeExpensesSlice';
import CreateIncomeModal from '../../../features/income_expenses/components/modals/CreateIncomeModal';

const IncomeEntries = () => {
  const dispatch = useDispatch();
  const { incomeEntries, loading } = useSelector((state) => state.incomeExpenses);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchEntries('Income'));
  }, [dispatch]);

  const handleSaveIncome = () => {
    dispatch(fetchEntries('Income'));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Income Entries</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track miscellaneous business income and receipts.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={() => alert('Exporting...')} />
          <Button variant='primary' className='shrink-0' onClick={() => setIsModalOpen(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Income
          </Button>
        </div>
      </div>

      <CreateIncomeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveIncome} 
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead>
            <TR>
              <TH>Date</TH>
              <TH>Reference</TH>
              <TH>Category</TH>
              <TH>Description</TH>
              <TH className="text-right">Amount</TH>
              <TH className="text-center">Action</TH>
            </TR>
          </THead>
          <TBody>
            {!loading && incomeEntries.length === 0 && (
              <TR>
                <TD colSpan={6} className="text-center py-10 text-slate-500 italic">No income entries found.</TD>
              </TR>
            )}
            {incomeEntries.map((item) => (
              <TR key={item.id}>
                <TD className="text-xs font-medium">{new Date(item.date).toLocaleDateString()}</TD>
                <TD className="text-xs font-bold text-primary">{item.reference || 'N/A'}</TD>
                <TD className="text-xs font-semibold">{item.category_name || 'Uncategorized'}</TD>
                <TD className="text-xs text-slate-500 italic truncate max-w-[200px]">{item.description}</TD>
                <TD className="text-right font-black text-emerald-600">₹ {parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TD>
                <TD className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button 
                      className="p-1 px-3 text-xs border border-rose-200 rounded text-rose-500 hover:bg-rose-50 transition-colors"
                      onClick={async () => {
                        if (window.confirm('Delete this income entry?')) {
                          try {
                            await dispatch(deleteEntry(item.id));
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>
    </div>
  );
};

export default IncomeEntries;
