import React, { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const AddAdjustmentModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    itemId: '',
    type: 'Add', // Add or Remove
    quantity: '',
    reason: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    console.log('Saving Adjustment:', formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Stock Adjustment"
      maxWidth="max-w-xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10">Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20">Apply Adjustment</Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Adjustment Date" 
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            className="h-11 text-xs"
          />
          <Select 
            label="Adjustment Type" 
            name="type"
            value={formData.type}
            onChange={handleChange}
            options={[
              { label: 'Add Stock (+)', value: 'Add' },
              { label: 'Remove Stock (-)', value: 'Remove' }
            ]} 
            className="h-11"
          />
        </div>

        <Select 
          label="Select Item" 
          name="itemId"
          value={formData.itemId}
          onChange={handleChange}
          options={[
            { label: 'Select Product', value: '' },
            { label: 'Wireless Mouse M235', value: '1' },
            { label: 'Mechanical Keyboard RGB', value: '2' }
          ]} 
          className="h-11"
        />

        <Input 
          label="Quantity" 
          name="quantity"
          type="number"
          placeholder="0"
          required 
          value={formData.quantity}
          onChange={handleChange}
          className="h-11"
        />

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Reason for Adjustment</label>
          <Select 
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            options={[
              { label: 'Select Reason', value: '' },
              { label: 'Physical Stock Count', value: 'Stock Count' },
              { label: 'Damaged Goods', value: 'Damaged' },
              { label: 'Expired Product', value: 'Expired' },
              { label: 'Direct Entry', value: 'Direct Entry' }
            ]} 
            className="h-11"
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddAdjustmentModal;



