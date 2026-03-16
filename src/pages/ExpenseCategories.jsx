import React, { useState } from 'react';
import Button from '../components/ui/Button';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';

import CreateExpenseCategoryModal from '../components/income-expenses/modals/CreateExpenseCategoryModal';

const ExpenseCategories = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categories, setCategories] = useState([
    { id: 1, name: 'Office Rent', desc: 'Monthly rent for business premises' },
    { id: 2, name: 'Electricity', desc: 'Utility bills and power costs' },
    { id: 3, name: 'Salaries', desc: 'Staff monthly salaries and bonuses' },
    { id: 4, name: 'Conveyance', desc: 'Travel and fuel expenses' },
    { id: 5, name: 'Stationery', desc: 'Office supplies and printing' },
  ]);

  const handleSaveCategory = (newData) => {
    const newCat = {
      id: Date.now(),
      name: newData.name,
      desc: newData.description || 'No description'
    };
    setCategories([...categories, newCat]);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Expense Categories</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Organize and classify your business spending.</p>
        </div>
        <Button variant='primary' className='shrink-0' onClick={() => setIsModalOpen(true)}>
          <span className="material-symbols-outlined text-lg mr-2 font-bold">add</span>
          Add Category
        </Button>
      </div>

      <CreateExpenseCategoryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveCategory} 
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden max-w-4xl">
        <Table>
          <THead>
            <TR>
              <TH>Category Name</TH>
              <TH>Description</TH>
              <TH className="text-center">Action</TH>
            </TR>
          </THead>
          <TBody>
            {categories.map((cat) => (
              <TR key={cat.id}>
                <TD className="text-xs font-bold uppercase tracking-wider">{cat.name}</TD>
                <TD className="text-xs text-slate-500">{cat.desc}</TD>
                <TD className="text-center px-4">
                  <div className="flex items-center justify-center gap-2">
                    <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-primary transition-all">
                      <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                    <button className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-slate-400 hover:text-rose-600 transition-all">
                      <span className="material-symbols-outlined text-lg">delete</span>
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

export default ExpenseCategories;
