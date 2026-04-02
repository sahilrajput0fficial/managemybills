import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/ui/Button';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import { fetchCategories, clearIncomeExpenseError, deleteCategory } from '../../../store/slices/incomeExpensesSlice';
import CreateExpenseCategoryModal from '../../../features/income_expenses/components/modals/CreateExpenseCategoryModal';

const ExpenseCategories = () => {
  const dispatch = useDispatch();
  const { expenseCategories, loading } = useSelector((state) => state.incomeExpenses);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories('Expense'));
  }, [dispatch]);

  const handleSaveCategory = () => {
    dispatch(fetchCategories('Expense')); // Refetch after save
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
            {!loading && expenseCategories.length === 0 && (
              <TR>
                <TD colSpan={3} className="text-center py-10 text-slate-500 italic">No categories found.</TD>
              </TR>
            )}
            {expenseCategories.map((cat) => (
              <TR key={cat.id}>
                <TD className="text-xs font-bold uppercase tracking-wider">{cat.name}</TD>
                <TD className="text-xs text-slate-500">{cat.description || 'No description'}</TD>
                <TD className="text-center px-4">
                  <div className="flex items-center justify-center gap-2">
                    <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-primary transition-all">
                      <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                    <button 
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-slate-400 hover:text-rose-600 transition-all"
                      onClick={async () => {
                        if (window.confirm('Are you sure you want to delete this category?')) {
                          try {
                            // Using a temporary local delete for now or implement deleteCategory thunk
                            await dispatch(deleteCategory(cat.id));
                            dispatch(fetchCategories('Expense'));
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      }}
                    >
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



