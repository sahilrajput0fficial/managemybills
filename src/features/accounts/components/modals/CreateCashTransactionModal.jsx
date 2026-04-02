import React, { useState } from 'react';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import Select from "../../../../components/ui/Select";
const CreateCashTransactionModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    voucherType: 'Expense',
    voucherId: '',
    type: 'CASH OUT',
    category: 'Conveyance',
    desc: '',
    amount: ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(formData);
    onClose();
  };

  const footer = (
    <div className="flex gap-4 w-full">
      <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
      <Button variant="primary" className="flex-1 font-black" onClick={handleSubmit}>LOG CASH ENTRY</Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log Cash Entry" footer={footer} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <Input 
            label="Date" 
            type="date"
            className="font-bold text-xs"
            value={formData.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            required
          />
          <Input 
            label="Voucher ID (Optional)" 
            placeholder="e.g. CV-102" 
            className="font-bold text-xs"
            value={formData.voucherId}
            onChange={(e) => handleInputChange('voucherId', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Select 
            label="Voucher Type" 
            options={['Expense', 'Receipt', 'Contra', 'Refund']}
            value={formData.voucherType}
            onChange={(e) => handleInputChange('voucherType', e.target.value)}
          />
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Movement Type</label>
            <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <button 
                type="button"
                onClick={() => handleInputChange('type', 'CASH IN')}
                className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all duration-300 ${formData.type === 'CASH IN' ? 'bg-white dark:bg-slate-800 shadow-sm text-emerald-600 border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
              >
                CASH IN
              </button>
              <button 
                type="button"
                onClick={() => handleInputChange('type', 'CASH OUT')}
                className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all duration-300 ${formData.type === 'CASH OUT' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
              >
                CASH OUT
              </button>
            </div>
          </div>
        </div>

        <Select 
          label="Category" 
          options={['Conveyance', 'Sales', 'Refreshments', 'Stationery', 'Utilities', 'Office Maint', 'Others']}
          value={formData.category}
          onChange={(e) => handleInputChange('category', e.target.value)}
        />

        <Input 
          label="Description" 
          placeholder="e.g. Uber ride to client meeting" 
          value={formData.desc}
          onChange={(e) => handleInputChange('desc', e.target.value)}
          required
        />

        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
           <Input 
            label="Amount (₹)" 
            type="number"
            className="text-2xl font-black tabular-nums tracking-tighter"
            placeholder="0.00" 
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            required
          />
        </div>
      </form>
    </Modal>
  );
};

export default CreateCashTransactionModal;



