import React, { useState } from 'react';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import Select from "../../../../components/ui/Select";

const CreateBankTransactionModal = ({ isOpen, onClose, onAdd, bankAccounts = [] }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    voucherType: 'Payment',
    ref: '',
    desc: '',
    bank: bankAccounts[0] || '',
    type: 'Withdrawal',
    amount: '',
    status: 'Pending'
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
      <Button variant="primary" className="flex-1 font-black" onClick={handleSubmit}>RECORD TRANSACTION</Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bank Ledger Entry" footer={footer} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <Input 
            label="Transaction Date" 
            type="date"
            className="font-bold text-xs"
            value={formData.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            required
          />
          <Select 
            label="Voucher Series" 
            options={['Payment', 'Receipt', 'Contra', 'Journal']}
            value={formData.voucherType}
            onChange={(e) => handleInputChange('voucherType', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-6 items-end">
          <Input 
            label="Reference / CHQ #" 
            placeholder="e.g. CHQ-662910" 
            className="font-black tracking-widest text-xs"
            value={formData.ref}
            onChange={(e) => handleInputChange('ref', e.target.value)}
            required
          />
          <Select 
            label="Select Bank Account" 
            options={bankAccounts.length > 0 ? bankAccounts : ['HDFC Business Hub', 'ICICI OD Account']}
            value={formData.bank}
            onChange={(e) => handleInputChange('bank', e.target.value)}
          />
        </div>

        <Input 
          label="Transaction Description" 
          placeholder="What is this transaction for?" 
          className="font-medium text-xs"
          value={formData.desc}
          onChange={(e) => handleInputChange('desc', e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ledger Type</label>
            <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <button 
                type="button"
                onClick={() => handleInputChange('type', 'Deposit')}
                className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all duration-300 ${formData.type === 'Deposit' ? 'bg-white dark:bg-slate-800 shadow-sm text-emerald-600 border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
              >
                DEPOSIT
              </button>
              <button 
                type="button"
                onClick={() => handleInputChange('type', 'Withdrawal')}
                className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all duration-300 ${formData.type === 'Withdrawal' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
              >
                WITHDRAWAL
              </button>
            </div>
          </div>
          <Input 
            label="Amount (₹)" 
            type="number"
            className="text-xl font-black tabular-nums tracking-tighter"
            placeholder="0.00" 
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            required
          />
        </div>

        <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/10">
          <span className="material-symbols-outlined text-primary font-bold">verified_user</span>
          <div className="flex-1">
             <Select 
              label="Reconciliation Status" 
              options={['Pending', 'Reconciled']}
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default CreateBankTransactionModal;



