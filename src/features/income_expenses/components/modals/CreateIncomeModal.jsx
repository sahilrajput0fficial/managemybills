import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import Select from '../../../../components/ui/Select';
import { fetchCategories, addEntry } from '../../../../store/slices/incomeExpensesSlice';
import { fetchAccounts } from '../../../../store/slices/accountSlice';
import { fetchCustomers } from '../../../../store/slices/customerSlice';

const CreateIncomeModal = ({ isOpen, onClose, onSave }) => {
  const dispatch = useDispatch();
  const { incomeCategories } = useSelector((state) => state.incomeExpenses);
  const { accounts } = useSelector((state) => state.accounts);
  const { items: customers } = useSelector((state) => state.customer);
  const { currentCompany } = useSelector((state) => state.company);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    category_id: '',
    account_id: '',
    party_id: '',
    amount: '',
    reference: '',
    description: '',
    status: 'Received',
  });

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchCategories('Income'));
      dispatch(fetchAccounts(currentCompany?.id));
      dispatch(fetchCustomers({ page: 1, limit: 100, companyId: currentCompany?.id }));
    }
  }, [isOpen, dispatch, currentCompany]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category_id || !formData.account_id || !formData.amount) {
      alert('Please fill in required fields (Category, Account, Amount)');
      return;
    }

    try {
      const entryData = {
        ...formData,
        type: 'Income',
        amount: parseFloat(formData.amount),
        party_id: formData.party_id || null,
        category_id: formData.category_id || null,
      };
      await dispatch(addEntry(entryData)).unwrap();
      if (onSave) onSave();
      onClose();
      // Reset form
      setFormData({
        date: new Date().toISOString().split('T')[0],
        category_id: '',
        account_id: '',
        party_id: '',
        amount: '',
        reference: '',
        description: '',
        status: 'Received',
      });
    } catch (err) {
      alert(err || 'Failed to save income');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record New Income"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6">Discard</Button>
          <Button variant="primary" onClick={handleSubmit} className="px-8 shadow-lg shadow-primary/20">
            Save Income Entry
          </Button>
        </div>
      }
    >
      <form className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Entry Date" 
            type="date" 
            value={formData.date} 
            onChange={(e) => handleInputChange('date', e.target.value)} 
            required
          />
          <Input 
            label="Reference (Optional)" 
            placeholder="e.g. Recpt #123"
            value={formData.reference} 
            onChange={(e) => handleInputChange('reference', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select 
            label="Income Category" 
            options={[
              { value: '', label: 'Select Category' },
              ...incomeCategories.map(cat => ({ value: cat.id, label: cat.name }))
            ]}
            value={formData.category_id}
            onChange={(e) => handleInputChange('category_id', e.target.value)}
            required
          />
          <Input 
            label="Amount (₹)" 
            type="number" 
            placeholder="0.00"
            className="text-right font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/50"
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select 
            label="Payment Account" 
            options={[
              { value: '', label: 'Select Account' },
              ...accounts.map(acc => ({ value: acc.id, label: acc.name }))
            ]}
            value={formData.account_id}
            onChange={(e) => handleInputChange('account_id', e.target.value)}
            required
          />
          <Select 
            label="Received From (Optional Party)" 
            options={[
              { value: '', label: 'None' },
              ...customers.map(c => ({ value: c.id, label: c.name }))
            ]}
            value={formData.party_id}
            onChange={(e) => handleInputChange('party_id', e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description / Notes</label>
          <textarea 
            className="w-full bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm p-4 outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 min-h-[100px] transition-all"
            placeholder="Enter additional details about this income..."
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
          />
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 border-dashed">
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest text-center">
            Note: This entry is isolated from the Ledger system.
          </p>
        </div>
      </form>
    </Modal>
  );
};

export default CreateIncomeModal;
