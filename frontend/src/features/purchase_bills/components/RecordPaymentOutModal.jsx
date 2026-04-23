import React, { useMemo, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { motion } from 'framer-motion';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { fetchAccounts, selectAllAccounts } from '../../../store/slices/accountSlice';
import { fetchSuppliers } from '../../../store/slices/supplierSlice';
import { addPayment } from '../../../store/slices/paymentSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchPurchaseBills } from '../../../store/slices/purchaseSlice';

const RecordPaymentOutModal = ({ isOpen, onClose, onSave }) => {
  const dispatch = useDispatch();
  const accounts = useSelector(selectAllAccounts);
  const suppliers = useSelector(state => state.supplier.items);
  const activeCompany = useSelector(selectActiveCompany);

  useEffect(() => {
    if (isOpen && activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      if (companyId !== 'default') {
        dispatch(fetchAccounts(companyId));
        dispatch(fetchSuppliers({ page: 1, limit: 100, companyId }));
      }
    }
  }, [isOpen, activeCompany, dispatch]);

  const [formData, setFormData] = useState({
    partyId: '',
    invoiceId: '', // We'll keep the name invoiceId for consistency with backend, but it's a Bill ID here
    referenceNumber: '',
    date: new Date().toISOString().split('T')[0],
    amount: '0.00',
    notes: '',
    paymentMethod: 'Cash',
    accountId: '',
  });

  const [partyBills, setPartyBills] = useState([]);
  const [fetchingBills, setFetchingBills] = useState(false);

  useEffect(() => {
    const fetchBillsForParty = async () => {
      if (formData.partyId && activeCompany) {
        setFetchingBills(true);
        try {
          const companyId = activeCompany.id || activeCompany._id;
          const result = await dispatch(fetchPurchaseBills({ 
            companyId, 
            supplierId: formData.partyId, 
            limit: 100 
          })).unwrap();
          // Filter only bills with balance due
          setPartyBills(result.items.filter(bill => parseFloat(bill.balance_due) > 0));
        } catch (error) {
          console.error("Failed to fetch party bills:", error);
        } finally {
          setFetchingBills(false);
        }
      } else {
        setPartyBills([]);
      }
    };

    fetchBillsForParty();
  }, [formData.partyId, activeCompany, dispatch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'invoiceId') {
      const selectedBill = partyBills.find(bill => bill.id === value);
      setFormData(prev => ({
        ...prev,
        invoiceId: value,
        amount: selectedBill ? selectedBill.balance_due.toString() : '0.00',
        referenceNumber: selectedBill ? `PAY-PUR-${selectedBill.bill_number}` : prev.referenceNumber
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    try {
      const companyId = activeCompany.id || activeCompany._id;
      if (!formData.partyId || !formData.accountId || !formData.amount || parseFloat(formData.amount) <= 0) {
        alert("Please fill in all required fields (Supplier, Account, and Amount)");
        return;
      }

      const paymentData = {
        companyId,
        partyId: formData.partyId,
        accountId: formData.accountId,
        invoiceId: formData.invoiceId, // This is billId on backend but shared field
        referenceNumber: formData.referenceNumber,
        date: formData.date,
        amount: parseFloat(formData.amount),
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        isOutgoing: true // CRITICAL: Tells backend it's a "Payment Out"
      };
      
      await dispatch(addPayment(paymentData)).unwrap();
      if (onSave) onSave();
      onClose();
      // Reset form
      setFormData({
        partyId: '',
        invoiceId: '',
        referenceNumber: '',
        date: new Date().toISOString().split('T')[0],
        amount: '0.00',
        notes: '',
        paymentMethod: 'Cash',
        accountId: '',
      });
    } catch (error) {
      alert(error || "Failed to record payment");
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
          <div className="size-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 group transition-all hover:bg-rose-600 hover:text-white">
            <span className="material-symbols-outlined text-[24px] font-bold group-hover:scale-110 transition-transform">payments</span>
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Record Payment Out</span>
        </div>
      }
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-between w-full p-2">
          <Button variant="outline" onClick={onClose} className="px-8 h-12 text-[11px] font-black uppercase tracking-widest border-2 hover:bg-slate-50">
            Cancel
          </Button>
          <Button onClick={handleSave} className="px-12 h-12 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-rose-500/25 bg-rose-600 hover:bg-rose-700">
            <span className="material-symbols-outlined text-lg mr-2 font-bold">check_circle</span>
            Save Payment
          </Button>
        </div>
      }
    >
      <div className="space-y-8 py-4 max-h-[70vh] overflow-y-auto px-1 custom-scrollbar">
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <SectionTitle icon="info" title="Payment Details" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Supplier / Vendor"
              name="partyId"
              value={formData.partyId}
              onChange={handleChange}
              options={[
                { label: 'Select Supplier', value: '' },
                ...suppliers.map(s => ({ label: s.name, value: s.id }))
              ]}
              required
              className="h-11 border-2 font-bold"
            />
            <Select
              label="Link to Purchase Bill (Optional)"
              name="invoiceId"
              value={formData.invoiceId}
              onChange={handleChange}
              options={[
                { label: fetchingBills ? 'Loading bills...' : 'Select Bill / On Account', value: '' },
                ...partyBills.map(bill => ({ 
                  label: `${bill.bill_number} (Bal: ₹${bill.balance_due})`, 
                  value: bill.id 
                }))
              ]}
              disabled={!formData.partyId || fetchingBills}
              className="h-11 border-2"
            />
            <Input
              label="Reference / Payment No"
              name="referenceNumber"
              placeholder="e.g. PAY-001"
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
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Paid Amount (₹)</label>
              <input
                type="number"
                name="amount"
                placeholder="0.00"
                value={formData.amount}
                onChange={handleChange}
                className="w-full px-4 h-11 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-rose-500 transition-all text-sm font-black text-rose-600 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-75">
          <SectionTitle icon="account_balance_wallet" title="Account & Method" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <Select
              label="Source Account"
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
            className="w-full p-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-rose-500 transition-all text-sm font-medium outline-none min-h-[80px] resize-none"
          />
        </div>
      </div>
    </Modal>
  );
};

export default RecordPaymentOutModal;



