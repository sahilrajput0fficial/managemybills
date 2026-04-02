import React, { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

import { useDispatch, useSelector } from 'react-redux';
import { addUnit } from '../../../store/slices/itemsSlice';

const AddUnitModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.items);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'Active'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.code) return;
    try {
      await dispatch(addUnit({
        name: formData.name,
        short_name: formData.code.toUpperCase()
      })).unwrap();
      setFormData({ code: '', name: '', description: '', status: 'Active' });
      onClose();
    } catch (error) {
      console.error('Failed to add unit:', error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Unit"
      maxWidth="max-w-lg"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10" disabled={loading}>Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20" loading={loading} disabled={loading}>
            {loading ? 'Saving...' : 'Save Unit'}
          </Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Unit Code" 
            name="code"
            placeholder="e.g. PCS, NOS" 
            required 
            value={formData.code}
            onChange={handleChange}
            className="h-11 font-mono uppercase"
          />
          <Input 
            label="Unit Name" 
            name="name"
            placeholder="e.g. Pieces, Numbers" 
            required 
            value={formData.name}
            onChange={handleChange}
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea 
            name="description"
            rows="3" 
            className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm transition-all outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 resize-none"
            placeholder="Brief description of this unit..."
            value={formData.description}
            onChange={handleChange}
          ></textarea>
        </div>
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

export default AddUnitModal;



