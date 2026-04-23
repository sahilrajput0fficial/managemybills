import React, { useState } from 'react';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import Select from "../../../../components/ui/Select";

const CreateChequeModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    chqNo: '',
    bank: '',
    party: '',
    amount: '',
    type: 'ISSUED',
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
      <Button variant="primary" className="flex-1 font-black" onClick={handleSubmit}>REGISTER CHEQUE</Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cheque Registration" footer={footer} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <Input 
            label="Issuance/Receive Date" 
            type="date"
            className="font-bold text-xs"
            value={formData.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            required
          />
          <Input 
            label="Cheque Number" 
            placeholder="6-digit number" 
            className="font-black tracking-[0.2em] text-center text-sm"
            value={formData.chqNo}
            onChange={(e) => handleInputChange('chqNo', e.target.value)}
            required
          />
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-5">
           <div className="grid grid-cols-2 gap-6">
            <Input 
              label="Bank Name" 
              placeholder="e.g. State Bank of India" 
              className="font-bold text-xs"
              value={formData.bank}
              onChange={(e) => handleInputChange('bank', e.target.value)}
              required
            />
            <Input 
              label="Party/Beneficiary" 
              placeholder="e.g. TechSolutions Inc." 
              className="font-bold text-xs"
              value={formData.party}
              onChange={(e) => handleInputChange('party', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <Input 
              label="Amount (₹)" 
              type="number"
              placeholder="0.00" 
              className="text-xl font-black tabular-nums tracking-tighter"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              required
            />
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Direction</label>
              <div className="flex p-0.5 bg-slate-200/50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <button 
                  type="button"
                  onClick={() => handleInputChange('type', 'RECEIVED')}
                  className={`flex-1 py-1.5 text-[9px] font-black rounded-lg transition-all duration-300 ${formData.type === 'RECEIVED' ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600' : 'text-slate-400'}`}
                >
                  RECEIVED
                </button>
                <button 
                  type="button"
                  onClick={() => handleInputChange('type', 'ISSUED')}
                  className={`flex-1 py-1.5 text-[9px] font-black rounded-lg transition-all duration-300 ${formData.type === 'ISSUED' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary' : 'text-slate-400'}`}
                >
                  ISSUED
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
             <span className="material-symbols-outlined font-black">pending_actions</span>
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">Cheque Lifecycle Status</span>
          </div>
          <div className="w-32">
            <Select 
              options={['Pending', 'Cleared', 'Bounced']}
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default CreateChequeModal;



