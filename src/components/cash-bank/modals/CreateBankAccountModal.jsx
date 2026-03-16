import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import Select from '../../ui/Select';

const CreateBankAccountModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    accountName: '',
    accountType: 'Current A/C',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    branch: '',
    openingBalance: '',
    description: ''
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
      <Button variant="primary" className="flex-1 font-black" onClick={handleSubmit}>CREATE ACCOUNT</Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Connect Bank Account" footer={footer} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <Input 
            label="Display Name" 
            placeholder="e.g. HDFC Business Hub" 
            className="font-bold text-xs"
            value={formData.accountName}
            onChange={(e) => handleInputChange('accountName', e.target.value)}
            required
          />
          <Select 
            label="Account Type" 
            options={['Current A/C', 'Savings A/C', 'Overdraft', 'Fixed Deposit', 'Cash Credit']}
            value={formData.accountType}
            onChange={(e) => handleInputChange('accountType', e.target.value)}
          />
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
          <Input 
            label="Bank Name" 
            placeholder="e.g. HDFC Bank Ltd" 
            className="font-bold text-xs"
            value={formData.bankName}
            onChange={(e) => handleInputChange('bankName', e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-6">
            <Input 
              label="Account Number" 
              placeholder="Enter digits" 
              className="font-bold text-xs"
              value={formData.accountNumber}
              onChange={(e) => handleInputChange('accountNumber', e.target.value)}
            />
            <Input 
              label="IFSC Code" 
              placeholder="HDFC0001234" 
              className="font-black tracking-widest text-xs"
              value={formData.ifscCode}
              onChange={(e) => handleInputChange('ifscCode', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Input 
            label="Branch Name" 
            placeholder="e.g. Worli, Mumbai" 
            className="font-bold text-xs text-slate-500 uppercase"
            value={formData.branch}
            onChange={(e) => handleInputChange('branch', e.target.value)}
          />
          <Input 
            label="Opening Balance (₹)" 
            type="number"
            placeholder="0.00" 
            className="font-black text-primary text-sm tabular-nums"
            value={formData.openingBalance}
            onChange={(e) => handleInputChange('openingBalance', e.target.value)}
          />
        </div>

        <Input 
          label="Purpose / Internal Note" 
          placeholder="e.g. Used for GST payments and salary" 
          className="italic text-xs"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
        />
      </form>
    </Modal>
  );
};

export default CreateBankAccountModal;
