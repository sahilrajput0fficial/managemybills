import React, { useState } from 'react';
import Button from '../components/ui/Button';
import ExportOptions from '../components/ui/ExportOptions';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import Badge from '../components/ui/Badge';

import CreateExpenseModal from '../components/income-expenses/modals/CreateExpenseModal';

const ExpenseEntries = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expenses, setExpenses] = useState([
    { id: 'EXP-5001', date: '2023-10-24', category: 'Rent', desc: 'Office Rent - Oct', amount: 45000, status: 'Paid' },
    { id: 'EXP-5002', date: '2023-10-26', category: 'Utilities', desc: 'Electricity Bill', amount: 8400, status: 'Pending' },
  ]);

  const handleSaveExpense = (newData) => {
    const newEntry = {
      id: newData.expenseId,
      date: newData.date,
      category: newData.category,
      desc: newData.description || 'No description',
      amount: parseFloat(newData.amount) || 0,
      status: newData.status
    };
    setExpenses([newEntry, ...expenses]);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Expense Entries</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage and track business operating expenses.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={() => alert('Exporting...')} />
          <Button variant='primary' className='shrink-0' onClick={() => setIsModalOpen(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Expense
          </Button>
        </div>
      </div>

      <CreateExpenseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveExpense} 
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead>
            <TR>
              <TH>Date</TH>
              <TH>Expense ID</TH>
              <TH>Category</TH>
              <TH>Description</TH>
              <TH className="text-right">Amount</TH>
              <TH>Status</TH>
              <TH className="text-center">Action</TH>
            </TR>
          </THead>
          <TBody>
            {expenses.map((item) => (
              <TR key={item.id}>
                <TD className="text-xs font-medium">{item.date}</TD>
                <TD className="text-xs font-bold text-primary">{item.id}</TD>
                <TD className="text-xs">{item.category}</TD>
                <TD className="text-xs text-slate-500 italic">{item.desc}</TD>
                <TD className="text-right font-black text-rose-600">₹ {item.amount.toLocaleString()}</TD>
                <TD><Badge variant={item.status === 'Paid' ? 'paid' : 'pending'}>{item.status}</Badge></TD>
                <TD className="text-center">
                  <button className="text-slate-400 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-lg">edit</span>
                  </button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>
    </div>
  );
};

export default ExpenseEntries;
