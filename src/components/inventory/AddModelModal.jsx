import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

const AddModelModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    status: 'Active'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    console.log('Saving Model:', formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Model"
      maxWidth="max-w-lg"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10">Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20">Save Model</Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        <Input 
          label="Model Name" 
          name="name"
          placeholder="e.g. WH-1000XM5, Galaxy S23 Ultra" 
          required 
          value={formData.name}
          onChange={handleChange}
          className="h-11"
        />
        <Select 
          label="Brand" 
          name="brand"
          value={formData.brand}
          onChange={handleChange}
          options={[
            { label: 'Select Brand', value: '' },
            { label: 'Sony', value: 'Sony' },
            { label: 'Samsung', value: 'Samsung' }
          ]} 
          className="h-11"
        />
        <Select 
          label="Status" 
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' }
          ]} 
          className="h-11"
        />
      </div>
    </Modal>
  );
};

export default AddModelModal;
