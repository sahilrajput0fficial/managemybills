import React, { useState } from 'react';
import Modal from "../../../components/ui/Modal";
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const QuickRestockModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    itemId: '',
    quantity: '',
    vendorId: '',
    urgency: 'Medium'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    console.log('Sending Restock Order:', formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quick Restock Request"
      maxWidth="max-w-xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10">Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20 bg-rose-500 hover:bg-rose-600 border-rose-500">Send Request</Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        <div className="bg-rose-50 dark:bg-rose-900/10 p-4 rounded-xl border border-rose-100 dark:border-rose-900/20 flex items-start gap-3">
          <span className="material-symbols-outlined text-rose-500">warning</span>
          <div>
            <p className="text-xs font-bold text-rose-600 uppercase tracking-wider">Low Stock Alert</p>
            <p className="text-xs text-rose-700/70 dark:text-rose-400 mt-1 font-medium">This item is currently below its safety stock level.</p>
          </div>
        </div>

        <Select 
          label="Item to Restock" 
          name="itemId"
          value={formData.itemId}
          onChange={handleChange}
          options={[
            { label: 'Select Product', value: '' },
            { label: 'Mechanical Keyboard RGB (Stock: 2)', value: '1' }
          ]} 
          className="h-11"
        />

        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Restock Quantity" 
            name="quantity"
            type="number"
            placeholder="0"
            required 
            value={formData.quantity}
            onChange={handleChange}
            className="h-11"
          />
          <Select 
            label="Priority Urgency" 
            name="urgency"
            value={formData.urgency}
            onChange={handleChange}
            options={[
              { label: 'High Priority', value: 'High' },
              { label: 'Medium Priority', value: 'Medium' },
              { label: 'Standard Priority', value: 'Standard' }
            ]} 
            className="h-11"
          />
        </div>

        <Select 
          label="Preferred Vendor" 
          name="vendorId"
          value={formData.vendorId}
          onChange={handleChange}
          options={[
            { label: 'Select Vendor', value: '' },
            { label: 'Acme Distribution', value: '1' },
            { label: 'Global Tech Wholesale', value: '2' }
          ]} 
          className="h-11"
        />
      </div>
    </Modal>
  );
};

export default QuickRestockModal;



