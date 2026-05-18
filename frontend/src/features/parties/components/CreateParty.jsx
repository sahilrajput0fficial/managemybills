import React, { useState, useEffect } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Checkbox from '../../../components/ui/Checkbox';
import Radio from '../../../components/ui/Radio';
import Switch from '../../../components/ui/Switch';
import { INDIAN_STATES, GST_TYPES, PAYMENT_TERMS, PAYMENT_MODES } from '../../../constants/parties';
import { useDispatch } from 'react-redux';
import { createCustomer, updateCustomer } from '../../../store/slices/customerSlice';

const CreateParty = ({ isOpen, onClose, onSave, type: defaultType = 'Customer', editMode = false, initialData = null }) => {
  const dispatch = useDispatch();

  const defaultForm = {
    name: '',
    type: defaultType,
    status: 'Active',
    mobile: '',
    email: '',
    gstType: 'Unregistered',
    placeOfSupply: 'Maharashtra',
    gstin: '22AAAAA0000A1Z5',
    pan: '',
    paymentTerms: '30 Days',
    paymentMode: 'Cash',
    billingAddress: '',
    shippingAddress: '',
    sameAsBilling: true,
    openingBalance: '0.00',
    balanceType: 'Dr',
    creditLimit: '',
    bankName: '',
    accountNo: '',
    ifscCode: '',
    remarks: ''
  };

  const [formData, setFormData] = useState(defaultForm);

  // Populate form when opening in edit mode
  useEffect(() => {
    if (isOpen) {
      if (editMode && initialData) {
        setFormData({
          name: initialData.name || '',
          type: initialData.type || defaultType,
          status: initialData.status || 'Active',
          mobile: initialData.mobile || '',
          email: initialData.email || '',
          gstType: initialData.gst_type || initialData.gstType || 'Unregistered',
          placeOfSupply: initialData.place_of_supply || initialData.placeOfSupply || 'Maharashtra',
          gstin: initialData.gstin || '',
          pan: initialData.pan || '',
          paymentTerms: initialData.payment_terms || initialData.paymentTerms || '30 Days',
          paymentMode: initialData.payment_mode || initialData.paymentMode || 'Cash',
          billingAddress: initialData.billing_address || initialData.billingAddress || '',
          shippingAddress: initialData.shipping_address || initialData.shippingAddress || '',
          sameAsBilling: false,
          openingBalance: initialData.opening_balance || initialData.openingBalance || '0.00',
          balanceType: initialData.balance_type || initialData.balanceType || 'Dr',
          creditLimit: initialData.credit_limit || initialData.creditLimit || '',
          bankName: initialData.bank_name || initialData.bankName || '',
          accountNo: initialData.account_no || initialData.accountNo || '',
          ifscCode: initialData.ifsc_code || initialData.ifscCode || '',
          remarks: initialData.remarks || ''
        });
      } else if (!editMode) {
        setFormData(defaultForm);
      }
    }
  }, [isOpen, editMode, initialData]);

  // Sync shipping address when "Same as Billing" is checked
  useEffect(() => {
    if (formData.sameAsBilling) {
      setFormData(prev => ({ ...prev, shippingAddress: prev.billingAddress }));
    }
  }, [formData.billingAddress, formData.sameAsBilling]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCustomChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      if (editMode && initialData) {
        const partyId = initialData.id || initialData._id;
        const result = await dispatch(updateCustomer({ id: partyId, updates: formData })).unwrap();
        onSave(result.customer || { ...initialData, ...formData });
      } else {
        const result = await dispatch(createCustomer(formData)).unwrap();
        onSave(result.customer || formData);
      }
      onClose();
    } catch (error) {
      console.error('Error saving party:', error);
      const errorMessage = typeof error === 'string' ? error : (error.message || 'Failed to save party.');
      alert(errorMessage);
    }
  };

  const handleSaveAndNew = async (e) => {
    if (e) e.preventDefault();
    try {
      const result = await dispatch(createCustomer(formData)).unwrap();
      onSave(result.customer || formData);
      setFormData({
        ...formData,
        name: '',
        mobile: '',
        email: '',
        gstin: '',
        pan: '',
        billingAddress: '',
        shippingAddress: '',
        openingBalance: '0.00',
        bankName: '',
        accountNo: '',
        ifscCode: '',
        remarks: ''
      });
    } catch (error) {
      console.error('Error creating party:', error);
      const errorMessage = typeof error === 'string' ? error : (error.message || 'Failed to create party.');
      alert(errorMessage);
    }
  };

  const SectionTitle = ({ icon, title }) => (
    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
      <span className="material-symbols-outlined text-primary text-[20px] font-bold">{icon}</span>
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">{title}</h3>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full pr-6 md:pr-10">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group transition-all hover:bg-primary hover:text-white shrink-0">
              <span className="material-symbols-outlined text-[24px] font-bold group-hover:scale-110 transition-transform">{editMode ? 'edit' : 'person_add'}</span>
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">{editMode ? 'Edit Party' : 'Add Party'}</span>
          </div>
          <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
            <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-800/50 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <Radio
                label="Customer"
                checked={formData.type === 'Customer'}
                onChange={() => handleCustomChange('type', 'Customer')}
              />
              <Radio
                label="Supplier"
                checked={formData.type === 'Supplier'}
                onChange={() => handleCustomChange('type', 'Supplier')}
              />
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2 hidden md:block"></div>
            <Switch
              id="party-status"
              label="Status"
              checked={formData.status === 'Active'}
              onChange={(checked) => handleCustomChange('status', checked ? 'Active' : 'Inactive')}
            />
          </div>
        </div>
      }
      maxWidth="max-w-4xl"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 w-full p-2">
          <Button variant="outline" onClick={onClose} className="px-8 h-12 text-[11px] font-black uppercase tracking-widest border-2 hover:bg-slate-50 transition-all w-full sm:w-auto justify-center">
            Cancel
          </Button>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
            <Button variant="secondary" onClick={handleSaveAndNew} className="px-8 h-12 text-[11px] font-black uppercase tracking-widest border-2 border-slate-200 shadow-sm w-full sm:w-auto justify-center">
              Save & New
            </Button>
            <Button onClick={handleSubmit} className="px-12 h-12 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/25 bg-primary hover:bg-primary/90 w-full sm:w-auto justify-center">
              <span className="material-symbols-outlined text-lg mr-2 font-bold">check_circle</span>
              Save Party
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-10 py-4 max-h-[70vh] overflow-y-auto px-1 custom-scrollbar">
        {/* BASIC INFORMATION */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <SectionTitle icon="info" title="Basic Information" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Input
                label="Party Name"
                name="name"
                placeholder="Enter party or business name"
                value={formData.name}
                onChange={handleChange}
                required
                className="h-11 font-bold border-2 focus:border-primary"
              />
            </div>
            <Input
              label="Mobile / Phone"
              name="mobile"
              placeholder="10-digit number"
              value={formData.mobile}
              onChange={handleChange}
              className="h-11 border-2"
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="example@mail.com"
              value={formData.email}
              onChange={handleChange}
              className="h-11 border-2"
            />
            <Select
              label="GST Type"
              name="gstType"
              value={formData.gstType}
              onChange={handleChange}
              options={GST_TYPES.map(t => ({ label: t, value: t }))}
              className="h-11 border-2"
            />
            <Select
              label="State / Place of Supply"
              name="placeOfSupply"
              value={formData.placeOfSupply}
              onChange={handleChange}
              options={INDIAN_STATES.map(s => ({ label: s, value: s }))}
              className="h-11 border-2"
            />
            <Input
              label="GSTIN"
              name="gstin"
              placeholder="e.g. 22AAAAA0000A1Z5"
              value={formData.gstin}
              onChange={handleChange}
              className="h-11 uppercase font-mono text-xs border-2 focus:border-primary"
            />
            <Input
              label="PAN Number"
              name="pan"
              placeholder="ABCDE1234F"
              value={formData.pan}
              onChange={handleChange}
              className="h-11 uppercase border-2"
            />
            <Select
              label="Payment Terms"
              name="paymentTerms"
              value={formData.paymentTerms}
              onChange={handleChange}
              options={PAYMENT_TERMS.map(t => ({ label: t, value: t }))}
              className="h-11 border-2"
            />
            <Select
              label="Payment Mode"
              name="paymentMode"
              value={formData.paymentMode}
              onChange={handleChange}
              options={PAYMENT_MODES.map(m => ({ label: m, value: m }))}
              className="h-11 border-2"
            />
          </div>
        </div>

        {/* ADDRESS & FINANCIAL */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-75">
          <SectionTitle icon="account_balance_wallet" title="Address & Financial" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Billing Address</label>
                <textarea
                  name="billingAddress"
                  placeholder="Street, area, city, pincode details..."
                  value={formData.billingAddress}
                  onChange={handleChange}
                  className="w-full p-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-sm transition-all text-sm font-medium outline-none min-h-[100px] resize-none"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Shipping Address</label>
                <div className="flex items-center gap-2">
                  <Checkbox
                    label="Same as Billing"
                    id="sameAsBilling"
                    name="sameAsBilling"
                    checked={formData.sameAsBilling}
                    onChange={handleChange}
                    className="scale-90"
                  />
                </div>
              </div>
              <textarea
                name="shippingAddress"
                placeholder={formData.sameAsBilling ? "Same as billing address" : "Enter shipping address..."}
                value={formData.shippingAddress}
                onChange={handleChange}
                disabled={formData.sameAsBilling}
                className={`w-full p-4 border-2 rounded-xl transition-all text-sm font-medium outline-none min-h-[100px] resize-none ${formData.sameAsBilling
                  ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-400 italic'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-sm'
                  }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-5 p-5 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Opening Balance (₹)</label>
                <div className="flex">
                  <input
                    type="number"
                    name="openingBalance"
                    value={formData.openingBalance}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 border-2 border-r-0 border-slate-200 dark:border-slate-800 rounded-l-xl focus:ring-0 focus:border-primary transition-all text-sm font-black outline-none h-11"
                  />
                  <select
                    name="balanceType"
                    value={formData.balanceType}
                    onChange={handleChange}
                    className="bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-800 rounded-r-xl px-2 text-[10px] font-black uppercase outline-none focus:border-primary transition-all h-11 cursor-pointer"
                  >
                    <option value="Dr">Dr</option>
                    <option value="Cr">Cr</option>
                  </select>
                </div>
              </div>
              <Input
                label="Credit Limit (₹)"
                name="creditLimit"
                type="number"
                placeholder="0.00"
                value={formData.creditLimit}
                onChange={handleChange}
                className="h-11 border-2"
              />
            </div>
          </div>
        </div>

        {/* BANK DETAILS */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-150">
          <SectionTitle icon="account_balance" title="Bank Details (Optional)" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              label="Bank Name"
              name="bankName"
              placeholder="e.g. HDFC Bank"
              value={formData.bankName}
              onChange={handleChange}
              className="h-11 border-2"
            />
            <Input
              label="Account No."
              name="accountNo"
              placeholder="Account number"
              value={formData.accountNo}
              onChange={handleChange}
              className="h-11 border-2"
            />
            <Input
              label="IFSC Code"
              name="ifscCode"
              placeholder="HDFC0001234"
              value={formData.ifscCode}
              onChange={handleChange}
              className="h-11 border-2"
            />
          </div>
        </div>

        {/* REMARKS */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 delay-200 mb-6">
          <SectionTitle icon="notes" title="Additional Details" />
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Remarks (Optional)</label>
            <textarea
              name="remarks"
              placeholder="Any notes about this party..."
              value={formData.remarks}
              onChange={handleChange}
              className="w-full p-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:ring-4 focus:ring-primary/10 focus:border-primary shadow-sm transition-all text-sm font-medium outline-none min-h-[80px] resize-none"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CreateParty;

