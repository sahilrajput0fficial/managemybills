import React, { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { useDispatch, useSelector } from 'react-redux';
import { addBrand } from '../../../store/slices/itemsSlice';

const AddBrandModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.items);
  const [formData, setFormData] = useState({
    name: '',
    status: 'Active',
    type: 'Product'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.name) return;
    try {
      await dispatch(addBrand(formData)).unwrap();
      setFormData({ name: '', status: 'Active', type: 'Product' });
      onClose();
    } catch (error) {
      console.error('Failed to add brand:', error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Brand"
      maxWidth="max-w-lg"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10">Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20">Save Brand</Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        <Input 
          label="Brand Name" 
          name="name"
          placeholder="e.g. Sony, Samsung, Apple" 
          required 
          value={formData.name}
          onChange={handleChange}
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

export default AddBrandModal;



