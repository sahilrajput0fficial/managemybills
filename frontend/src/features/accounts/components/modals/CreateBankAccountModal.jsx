import Modal from '../../../../components/ui/Modal.jsx';
import Button from '../../../../components/ui/Button.jsx';
import Input from '../../../../components/ui/Input.jsx';
import Select from "../../../../components/ui/Select.jsx";
import { useDispatch, useSelector } from 'react-redux';
import { createAccount } from '../../../../store/slices/accountSlice.js'
import { selectActiveCompany } from '../../../../store/slices/companySlice.js';
import { toast } from '@/lib/toast';
import { useState } from 'react';


const CreateBankAccountModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    type: 'Bank',
    bank_name: '',
    acc_number: '',
    ifsc: '',
    opening_balance: 0,
    opening_balance_date: new Date().toISOString().split('T')[0]
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeCompany) {
      toast.error("No active company found");
      return;
    }

    setLoading(true);
    try {
      const resultAction = await dispatch(createAccount({
        ...formData,
        company_id: activeCompany.id || activeCompany._id
      }));

      if (createAccount.fulfilled.match(resultAction)) {
        toast.success('Account created successfully!');
        onClose();
        // Reset form
        setFormData({
          name: '',
          type: 'Bank',
          bank_name: '',
          acc_number: '',
          ifsc: '',
          opening_balance: 0,
          opening_balance_date: new Date().toISOString().split('T')[0]
        });
      } else {
        toast.error(resultAction.payload || 'Failed to create account');
      }
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const footer = (
    <div className="flex gap-4 w-full">
      <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>Cancel</Button>
      <Button variant="primary" className="flex-1 font-black" onClick={handleSubmit} loading={loading}>
        {loading ? 'CREATING...' : 'CREATE ACCOUNT'}
      </Button>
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
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            required
          />
          <Select
            label="Account Type"
            options={['Bank', 'Cash', 'Digital Wallet', 'Other']}
            value={formData.type}
            onChange={(e) => handleInputChange('type', e.target.value)}
          />
        </div>

        {formData.type === 'Bank' && (
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4 animate-in fade-in duration-300">
            <Input
              label="Bank Name"
              placeholder="e.g. HDFC Bank Ltd"
              className="font-bold text-xs"
              value={formData.bank_name}
              onChange={(e) => handleInputChange('bank_name', e.target.value)}
              required
            />

            <div className="grid grid-cols-2 gap-6">
              <Input
                label="Account Number"
                placeholder="Enter digits"
                className="font-bold text-xs"
                value={formData.acc_number}
                onChange={(e) => handleInputChange('acc_number', e.target.value)}
                required
              />
              <Input
                label="IFSC Code"
                placeholder="HDFC0001234"
                className="font-black tracking-widest text-xs"
                value={formData.ifsc}
                onChange={(e) => handleInputChange('ifsc', e.target.value)}
                required
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          <Input
            label="Opening Balance (₹)"
            type="number"
            placeholder="0.00"
            className="font-black text-primary text-sm tabular-nums"
            value={formData.opening_balance}
            onChange={(e) => handleInputChange('opening_balance', e.target.value)}
          />
          <Input
            label="Opening Balance Date"
            type="date"
            className="font-bold text-xs"
            value={formData.opening_balance_date}
            onChange={(e) => handleInputChange('opening_balance_date', e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};

export default CreateBankAccountModal;



