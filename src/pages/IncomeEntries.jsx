import React, { useState } from 'react';
import Button from '../components/ui/Button';
import ExportOptions from '../components/ui/ExportOptions';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import Badge from '../components/ui/Badge';

import CreateIncomeModal from '../components/income-expenses/modals/CreateIncomeModal';

const IncomeEntries = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [incomes, setIncomes] = useState([
    { id: 'INC-1001', date: '2023-10-25', category: 'Interest', desc: 'Bank FD Interest', amount: 5400, status: 'Received' },
    { id: 'INC-1002', date: '2023-10-26', category: 'Commission', desc: 'Referral Bonus', amount: 1200, status: 'Pending' },
  ]);

  const handleSaveIncome = (newData) => {
    const newEntry = {
      id: newData.incomeId,
      date: newData.date,
      category: newData.category,
      desc: newData.description || 'No description',
      amount: parseFloat(newData.amount) || 0,
      status: newData.status
    };
    setIncomes([newEntry, ...incomes]);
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
              <TH>Income ID</TH>
              <TH>Category</TH>
              <TH>Description</TH>
              <TH className="text-right">Amount</TH>
              <TH>Status</TH>
              <TH className="text-center">Action</TH>
            </TR>
          </THead>
          <TBody>
            {incomes.map((item) => (
              <TR key={item.id}>
                <TD className="text-xs font-medium">{item.date}</TD>
                <TD className="text-xs font-bold text-primary">{item.id}</TD>
                <TD className="text-xs">{item.category}</TD>
                <TD className="text-xs text-slate-500 italic">{item.desc}</TD>
                <TD className="text-right font-black text-emerald-600">₹ {item.amount.toLocaleString()}</TD>
                <TD><Badge variant={item.status === 'Received' ? 'paid' : 'pending'}>{item.status}</Badge></TD>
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

export default IncomeEntries;
