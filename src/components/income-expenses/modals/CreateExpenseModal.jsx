import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import Select from '../../ui/Select';
import FileUpload from '../../ui/FileUpload';

const CreateExpenseModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    expenseId: `EXP-${Math.floor(1000 + Math.random() * 9000)}`,
    category: 'Office Rent',
    amount: '',
    description: '',
    paymentAccount: 'Petty Cash',
    status: 'Paid',
    attachment: null
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record New Expense"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClose={onClose} className="px-6">Discard</Button>
          <Button variant="primary" onClick={handleSubmit} className="px-8 shadow-lg shadow-primary/20">
            Save Expense Entry
          </Button>
        </div>
      }
    >
      <form className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Expense Date" 
            type="date" 
            value={formData.date} 
            onChange={(e) => handleInputChange('date', e.target.value)} 
          />
          <Input 
            label="Expense ID" 
            value={formData.expenseId} 
            readOnly 
            className="bg-slate-50 dark:bg-slate-800/50 font-mono text-xs" 
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select 
            label="Expense Category" 
            options={['Office Rent', 'Electricity', 'Salaries', 'Conveyance', 'Stationery', 'Utilities', 'Taxes', 'Others']}
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
          />
          <Input 
            label="Amount (₹)" 
            type="number" 
            placeholder="0.00"
            className="text-right font-black text-rose-600 dark:text-rose-400 bg-rose-50/30 dark:bg-rose-900/10 border-rose-100 dark:border-rose-800/50"
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select 
            label="Payment Account" 
            options={['Petty Cash', 'Company Cash', 'HDFC Business Hub', 'ICICI OD Account']}
            value={formData.paymentAccount}
            onChange={(e) => handleInputChange('paymentAccount', e.target.value)}
          />
          <Select 
            label="Payment Status" 
            options={['Paid', 'Pending', 'Cancelled']}
            value={formData.status}
            onChange={(e) => handleInputChange('status', e.target.value)}
          />
        </div>

        <FileUpload 
          label="Bill / Receipt Attachment" 
          onChange={(file) => handleInputChange('attachment', file)} 
        />

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description / Notes</label>
          <textarea 
            className="w-full bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm p-4 outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 min-h-[100px] transition-all"
            placeholder="Enter additional details about this expense..."
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
          />
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 border-dashed">
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest text-center">
            This entry will be reflected in your Expense Reports and Cash/Bank Ledger
          </p>
        </div>
      </form>
    </Modal>
  );
};

export default CreateExpenseModal;
