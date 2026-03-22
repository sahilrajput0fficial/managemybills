import Input from '../ui/Input';
import Select from '../ui/Select';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAccounts, selectAllAccounts } from '../../store/slices/accountSlice';
import { selectActiveCompany } from '../../store/slices/companySlice';
import { formatCurrency } from '../../utils/pdfGenerator';
import { useMemo, useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const RecordPaymentInModal = ({ isOpen, onClose, onSave }) => {
  const dispatch = useDispatch();
  const accounts = useSelector(selectAllAccounts);
  const activeCompany = useSelector(selectActiveCompany);

  useEffect(() => {
    if (isOpen && activeCompany) {
      dispatch(fetchAccounts(activeCompany.id || activeCompany._id));
    }
  }, [isOpen, activeCompany, dispatch]);

  const [formData, setFormData] = useState({
    party: '',
    refNo: '',
    date: new Date().toISOString().split('T')[0],
    amount: '0.00',
    notes: '',
    paymentMode: 'Cash',
    account: '',
    enableTDS: false,
    tdsRate: '2.00',
    tdsAmount: '0.00',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const amount = parseFloat(name === 'amount' ? value : formData.amount) || 0;

    if (name === 'tdsRate' && value !== formData.tdsRate) {
      const rate = parseFloat(value) || 0;
      const calcAmount = ((amount * rate) / 100).toFixed(2);
      setFormData(prev => ({ ...prev, tdsRate: value, tdsAmount: calcAmount }));
    } else if (name === 'tdsAmount' && value !== formData.tdsAmount) {
      const tAmt = parseFloat(value) || 0;
      const calcRate = amount > 0 ? ((tAmt / amount) * 100).toFixed(2) : '0.00';
      setFormData(prev => ({ ...prev, tdsAmount: value, tdsRate: calcRate }));
    } else if (name === 'amount' && value !== formData.amount) {
      const rate = parseFloat(formData.tdsRate) || 0;
      const calcAmount = ((parseFloat(value || 0) * rate) / 100).toFixed(2);
      setFormData(prev => ({ ...prev, amount: value, tdsAmount: calcAmount }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  const netReceived = useMemo(() => {
    const amount = parseFloat(formData.amount) || 0;
    const tds = formData.enableTDS ? (parseFloat(formData.tdsAmount) || 0) : 0;
    return (amount - tds).toFixed(2);
  }, [formData.amount, formData.enableTDS, formData.tdsAmount]);

  const accountOptions = useMemo(() => {
    const isCashMode = formData.paymentMode === 'Cash';
    const filtered = accounts.filter(acc =>
      isCashMode ? (acc.type === 'Cash' || acc.type === 'Digital Wallet') : acc.type === 'Bank'
    );

    const options = filtered.map(acc => ({
      label: `${acc.name} (${formatCurrency(acc.current_balance)})`,
      value: acc.id
    }));

    return [
      { label: isCashMode ? 'Select Cash Account' : 'Select Bank Account', value: '' },
      ...options
    ];
  }, [formData.paymentMode, accounts]);

  const selectedAccount = useMemo(() => {
    return accounts.find(acc => acc.id === formData.account);
  }, [formData.account, accounts]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[20px] font-bold">add_circle</span>
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">PAYMENT IN</span>
        </div>
      }
      maxWidth="max-w-2xl"
      footer={
        <div className="flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between px-1">
            <div className="hidden sm:flex items-center gap-6">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 font-black">CTRL</kbd>
                <span>+</span>
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 font-black">S</kbd>
                <span className="ml-1">Quick Save</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 font-black">ESC</kbd>
                <span className="ml-1">Discard</span>
              </div>
            </div>
            <div className="flex gap-3 ml-auto">
              <Button variant="outline" onClick={onClose} className="px-6 h-11 text-[10px] font-black uppercase tracking-widest border-slate-200 dark:border-slate-700">Discard</Button>
              <Button onClick={handleSave} className="px-10 h-11 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 rounded-xl">
                <span className="material-symbols-outlined text-lg mr-2">check_circle</span>
                Record Payment
              </Button>
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-8 py-2">
        {/* TRANSACTION DETAILS */}
        <div className="space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="material-symbols-outlined text-slate-400 text-[18px]">receipt_long</span>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Transaction Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Party / Customer</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">person_search</span>
                <select
                  name="party"
                  value={formData.party}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11 appearance-none"
                >
                  <option value="">Search Party...</option>
                  <option value="1">Acme Corp</option>
                  <option value="2">Global Industries</option>
                  <option value="3">Stark Ventures</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
              </div>
            </div>

            <Input
              label="Ref No / Transaction ID"
              name="refNo"
              placeholder="Ref # (e.g. TXN123456)"
              value={formData.refNo}
              onChange={handleChange}
              className="h-11"
            />

            <Input
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              className="h-11"
            />

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  name="amount"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-black text-emerald-600 dark:text-emerald-400 outline-none h-11"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Notes / Remarks</label>
            <textarea
              name="notes"
              placeholder="Enter any additional payment notes..."
              value={formData.notes}
              onChange={handleChange}
              className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none min-h-[100px] resize-none"
            />
          </div>
        </div>

        {/* PAYMENT MODE */}
        <div className="space-y-5 px-5 py-6 bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-slate-400 text-[18px]">account_balance_wallet</span>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Payment Mode</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Select
              label="Payment Mode"
              name="paymentMode"
              value={formData.paymentMode}
              onChange={handleChange}
              options={[
                { label: 'Cash', value: 'Cash' },
                { label: 'Cheque', value: 'Cheque' },
                { label: 'Bank Transfer', value: 'Bank Transfer' },
                { label: 'UPI', value: 'UPI' },
                { label: 'Card', value: 'Card' },
                { label: 'NEFT/RTGS', value: 'NEFT/RTGS' },
              ]}
              className="h-11"
            />

            <div className="space-y-2">
              <Select
                label="Select Account"
                name="account"
                value={formData.account}
                onChange={handleChange}
                options={accountOptions}
                className="h-11 border-emerald-500/30 font-bold"
              />
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Selected Account Balance:</span>
                <span className="text-xs font-black text-emerald-500">
                  {selectedAccount ? formatCurrency(selectedAccount.current_balance) : '₹ 0.00'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TDS DEDUCTION */}
        <div className="space-y-4 px-5 py-4 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="enableTDS"
                name="enableTDS"
                checked={formData.enableTDS}
                onChange={handleChange}
                className="size-5 rounded border-slate-300 text-primary focus:ring-primary/20 transition-all cursor-pointer"
              />
              <label htmlFor="enableTDS" className="text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer">TDS DEDUCTION</label>
            </div>
          </div>

          {formData.enableTDS && (
            <div className="pt-4 border-t border-emerald-100 dark:border-emerald-900/30 space-y-4 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 block ml-1">TDS Rate (%)</label>
                  <div className="relative">
                    <input
                      type="number"
                      name="tdsRate"
                      placeholder="0.00"
                      value={formData.tdsRate}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-emerald-500/20 rounded-xl focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all text-sm font-bold outline-none h-11"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 block ml-1">TDS Amount</label>
                  <div className="relative">
                    <input
                      type="number"
                      name="tdsAmount"
                      placeholder="0.00"
                      value={formData.tdsAmount}
                      onChange={handleChange}
                      className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-emerald-500/20 rounded-xl focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all text-sm font-bold outline-none h-11"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center bg-emerald-100/50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-500/10">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Net Received:</span>
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">₹{netReceived}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RecordPaymentInModal;
