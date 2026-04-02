import React, { useMemo, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { fetchAccounts, selectAllAccounts } from '../../../store/slices/accountSlice';
import { fetchCustomers } from '../../../store/slices/customerSlice';
import { addPayment } from '../../../store/slices/paymentSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchInvoices } from '../../../store/slices/invoiceSlice';



const RecordPaymentInModal = ({ isOpen, onClose, onSave }) => {
  const dispatch = useDispatch();
  const accounts = useSelector(selectAllAccounts);
  const customers = useSelector(state => state.customer.items);
  const activeCompany = useSelector(selectActiveCompany);

  useEffect(() => {
    if (isOpen && activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      if (companyId !== 'default') {
        dispatch(fetchAccounts(companyId));
        dispatch(fetchCustomers({ page: 1, limit: 100, companyId }));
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
    enableTDS: false,
    tdsRate: '2.00',
    tdsAmount: '0.00',
  });

  const [partyInvoices, setPartyInvoices] = useState([]);
  const [fetchingInvoices, setFetchingInvoices] = useState(false);

  useEffect(() => {
    const fetchInvoicesForParty = async () => {
      if (formData.partyId && activeCompany) {
        setFetchingInvoices(true);
        try {
          const companyId = activeCompany.id || activeCompany._id;
          const result = await dispatch(fetchInvoices({ 
            companyId, 
            partyId: formData.partyId, 
            limit: 100 
          })).unwrap();
          // Filter only invoices with balance due
          setPartyInvoices(result.items.filter(inv => parseFloat(inv.balance_due) > 0));
        } catch (error) {
          console.error("Failed to fetch party invoices:", error);
        } finally {
          setFetchingInvoices(false);
        }
      } else {
        setPartyInvoices([]);
      }
    };

    fetchInvoicesForParty();
  }, [formData.partyId, activeCompany, dispatch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'invoiceId') {
      const selectedInvoice = partyInvoices.find(inv => inv.id === value);
      setFormData(prev => ({
        ...prev,
        invoiceId: value,
        amount: selectedInvoice ? selectedInvoice.balance_due.toString() : '0.00',
        referenceNumber: selectedInvoice ? `PAY-${selectedInvoice.invoice_number}` : prev.referenceNumber
      }));
      return;
    }
    
    if (name === 'amount' || name === 'tdsRate' || name === 'tdsAmount') {
      const amount = parseFloat(name === 'amount' ? value : formData.amount) || 0;
      const rate = parseFloat(name === 'tdsRate' ? value : formData.tdsRate) || 0;
      
      if (name === 'tdsAmount') {
        const tAmt = parseFloat(value) || 0;
        const calcRate = amount > 0 ? ((tAmt / amount) * 100).toFixed(2) : '0.00';
        setFormData(prev => ({ ...prev, tdsAmount: value, tdsRate: calcRate }));
      } else {
        const calcAmount = ((amount * rate) / 100).toFixed(2);
        setFormData(prev => ({ 
          ...prev, 
          [name]: value, 
          tdsAmount: calcAmount 
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSave = async () => {
    try {
      const companyId = activeCompany.id || activeCompany._id;
      if (!formData.partyId || !formData.accountId || !formData.amount || parseFloat(formData.amount) <= 0) {
        alert("Please fill in all required fields (Party, Account, and Amount)");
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
        notes: formData.notes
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
        enableTDS: false,
        tdsRate: '2.00',
        tdsAmount: '0.00',
      });
    } catch (error) {
      alert(error || "Failed to record payment");
    }
  };

  const netReceived = useMemo(() => {
    const amount = parseFloat(formData.amount) || 0;
    const tds = formData.enableTDS ? (parseFloat(formData.tdsAmount) || 0) : 0;
    return (amount - tds).toFixed(2);
  }, [formData.amount, formData.enableTDS, formData.tdsAmount]);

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
            <span className="material-symbols-outlined text-[24px] font-bold group-hover:scale-110 transition-transform">add_card</span>
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Record Payment</span>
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
        {/* BASIC INFORMATION */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <SectionTitle icon="info" title="Payment Details" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Party / Customer"
              name="partyId"
              value={formData.partyId}
              onChange={handleChange}
              options={[
                { label: 'Select Party', value: '' },
                ...customers.map(c => ({ label: c.name, value: c.id }))
              ]}
              required
              className="h-11 border-2 font-bold"
            />
            <Select
              label="Link to Invoice (Optional)"
              name="invoiceId"
              value={formData.invoiceId}
              onChange={handleChange}
              options={[
                { label: fetchingInvoices ? 'Loading invoices...' : 'Select Invoice / On Account', value: '' },
                ...partyInvoices.map(inv => ({ 
                  label: `${inv.invoice_number} (Bal: ₹${inv.balance_due})`, 
                  value: inv.id 
                }))
              ]}
              disabled={!formData.partyId || fetchingInvoices}
              className="h-11 border-2"
            />
            <Input
              label="Reference / Receipt No"
              name="referenceNumber"
              placeholder="e.g. REC-102"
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
                className="w-full px-4 h-11 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-primary transition-all text-sm font-black text-emerald-600 outline-none"
              />
            </div>
          </div>
        </div>

        {/* ACCOUNT INFORMATION */}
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
              label="Target Account"
              name="accountId"
              value={formData.accountId}
              onChange={handleChange}
              options={accountOptions}
              required
              className="h-11 border-2 font-bold"
            />
          </div>
        </div>

        {/* TDS SECTION */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-150 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border-2 border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <input
              type="checkbox"
              id="enableTDS"
              name="enableTDS"
              checked={formData.enableTDS}
              onChange={handleChange}
              className="size-5 rounded border-2 border-slate-300 dark:border-slate-600 text-primary focus:ring-primary pointer-events-auto"
            />
            <label htmlFor="enableTDS" className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300">Enable TDS Deduction</label>
          </div>

          {formData.enableTDS && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="grid grid-cols-2 gap-6 pt-2">
              <Input
                label="TDS Rate (%)"
                name="tdsRate"
                type="number"
                value={formData.tdsRate}
                onChange={handleChange}
                className="h-11 border-2"
              />
              <Input
                label="TDS Amount (₹)"
                name="tdsAmount"
                type="number"
                value={formData.tdsAmount}
                onChange={handleChange}
                className="h-11 border-2"
              />
              <div className="col-span-2 flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border-2 border-emerald-500/20 shadow-sm mt-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Net Received:</span>
                <span className="text-2xl font-black text-emerald-600">₹{netReceived}</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* NOTES */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-200">
          <SectionTitle icon="notes" title="Additional Notes" />
          <textarea
            name="notes"
            placeholder="Any remarks about this receipt..."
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



