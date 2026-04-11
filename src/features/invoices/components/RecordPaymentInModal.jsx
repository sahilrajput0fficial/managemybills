import React, { useMemo, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { motion } from 'framer-motion';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { fetchAccounts, selectAllAccounts } from '../../../store/slices/accountSlice';
import { addPayment } from '../../../store/slices/paymentSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { toast } from '@/lib/toast';

const RecordPaymentInModal = ({ isOpen, onClose, invoice, onSave }) => {
  const dispatch = useDispatch();
  const accounts = useSelector(selectAllAccounts);
  const activeCompany = useSelector(selectActiveCompany);

  useEffect(() => {
    if (isOpen && activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      if (companyId !== 'default') {
        dispatch(fetchAccounts(companyId));
      }
    }
  }, [isOpen, activeCompany, dispatch]);

  const [formData, setFormData] = useState({
    partyId: '',
    invoiceId: '',
    referenceNumber: '',
    date: new Date().toISOString().split('T')[0],
    amount: '0.00',
    notes: '',
    paymentMethod: 'Cash',
    accountId: '',
  });

  useEffect(() => {
    if (invoice) {
      setFormData(prev => ({
        ...prev,
        partyId: invoice.customer_id,
        invoiceId: invoice.id,
        amount: invoice.balance_due.toString(),
        referenceNumber: `PAY-SAL-${invoice.invoice_number}`,
        notes: `Payment received for Invoice ${invoice.invoice_number}`
      }));
    }
  }, [invoice]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    try {
      const companyId = activeCompany.id || activeCompany._id;
      if (!formData.accountId || !formData.amount || parseFloat(formData.amount) <= 0) {
        toast.error("Please fill in all required fields (Account and Amount)");
        return;
      }

      const paymentData = {
        companyId,
        partyId: formData.partyId,
        accountId: formData.accountId,
        invoiceId: formData.invoiceId,
        referenceNumber: formData.referenceNumber,
        date: formData.date,
        amount: parseFloat(formData.amount),
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        isOutgoing: false // Payment In
      };
      
      await dispatch(addPayment(paymentData)).unwrap();
      toast.success("Payment recorded successfully");
      if (onSave) onSave();
      onClose();
    } catch (error) {
      toast.error(error || "Failed to record payment");
    }
  };

  const accountOptions = useMemo(() => {
    const isCashMode = formData.paymentMethod === 'Cash';
    const filtered = accounts.filter(acc =>
      isCashMode ? (acc.type === 'Cash' || acc.type === 'Digital Wallet') : acc.type === 'Bank'
    );

    return [
      { label: isCashMode ? 'Select Cash Account' : 'Select Bank Account', value: '' },
      ...filtered.map(acc => ({
        label: `${acc.name} (₹${acc.current_balance})`,
        value: acc.id
      }))
    ];
  }, [formData.paymentMethod, accounts]);

  const SectionTitle = ({ icon, title }) => (
    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-4 mt-6 first:mt-0">
      <span className="material-symbols-outlined text-primary text-[20px] font-bold">{icon}</span>
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">{title}</h3>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group transition-all hover:bg-primary hover:text-white">
            <span className="material-symbols-outlined text-[24px] font-bold group-hover:scale-110 transition-transform">currency_rupee</span>
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase text-primary">Record Payment In</span>
        </div>
      }
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-between w-full p-2">
          <Button variant="outline" onClick={onClose} className="px-8 h-12 text-[11px] font-black uppercase tracking-widest border-2 hover:bg-slate-50">
            Cancel
          </Button>
          <Button onClick={handleSave} className="px-12 h-12 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/25 bg-primary hover:bg-primary/90">
            <span className="material-symbols-outlined text-lg mr-2 font-bold">check_circle</span>
            Save Payment
          </Button>
        </div>
      }
    >
      <div className="space-y-8 py-4 max-h-[70vh] overflow-y-auto px-1 custom-scrollbar">
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <SectionTitle icon="info" title="Payment Details" />
          
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Customer</p>
                    <p className="text-sm font-black text-slate-700 dark:text-slate-200">{invoice?.customer_name}</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Invoice Balance</p>
                    <p className="text-sm font-black text-primary">₹{invoice?.balance_due}</p>
                </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Reference / Payment No"
              name="referenceNumber"
              placeholder="e.g. PAY-SAL-001"
              value={formData.referenceNumber}
              onChange={handleChange}
              className="h-11 border-2"
            />
            <Input
              label="Payment Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              className="h-11 border-2"
            />
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Received Amount (₹)</label>
              <input
                type="number"
                name="amount"
                placeholder="0.00"
                value={formData.amount}
                onChange={handleChange}
                className="w-full px-4 h-11 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-primary transition-all text-sm font-black text-primary outline-none"
              />
            </div>
            <Select
              label="Payment Method"
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              options={[
                { label: 'Cash', value: 'Cash' },
                { label: 'Bank Transfer', value: 'Bank Transfer' },
                { label: 'UPI', value: 'UPI' },
                { label: 'Cheque', value: 'Cheque' },
              ]}
              className="h-11 border-2"
            />
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-75">
          <SectionTitle icon="account_balance_wallet" title="Account Selection" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Destination Account"
              name="accountId"
              value={formData.accountId}
              onChange={handleChange}
              options={accountOptions}
              required
              className="h-11 border-2 font-bold"
            />
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-200">
          <SectionTitle icon="notes" title="Additional Notes" />
          <textarea
            name="notes"
            placeholder="Any remarks about this payment..."
            value={formData.notes}
            onChange={handleChange}
            className="w-full p-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-primary transition-all text-sm font-medium outline-none min-h-[80px] resize-none"
          />
        </div>
      </div>
    </Modal>
  );
};

export default RecordPaymentInModal;
