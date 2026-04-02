import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addCategory } from '../../../store/slices/itemsSlice';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const AddCategoryModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'Active'
  });

  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.items);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name) return;
    
    try {
      await dispatch(addCategory(formData)).unwrap();
      setFormData({ name: '', description: '', status: 'Active' });
      onClose();
    } catch (err) {
      console.error('Failed to save category:', err);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Category"
      maxWidth="max-w-lg"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} disabled={loading} className="px-6 h-10">Cancel</Button>
          <Button 
            onClick={handleSave} 
            loading={loading}
            disabled={!formData.name || loading}
            className="px-8 h-10 shadow-md shadow-primary/20"
          >
            Save Category
          </Button>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        <Input 
          label="Category Name" 
          name="name"
          placeholder="e.g. Electronics, Groceries" 
          required 
          value={formData.name}
          onChange={handleChange}
          className="h-11"
        />
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea 
            name="description"
            rows="3" 
            className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm transition-all outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 resize-none"
            placeholder="Brief description of this category..."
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

export default AddCategoryModal;



