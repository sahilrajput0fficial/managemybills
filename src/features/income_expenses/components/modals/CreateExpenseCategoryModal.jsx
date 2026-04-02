import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import { addCategory } from '../../../../store/slices/incomeExpensesSlice';

const CreateExpenseCategoryModal = ({ isOpen, onClose, onSave }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return;
    
    try {
      await dispatch(addCategory({ ...formData, type: 'Expense' })).unwrap();
      if (onSave) onSave();
      onClose();
      setFormData({ name: '', description: '' });
    } catch (err) {
      alert(err || 'Failed to add category');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Expense Category"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose}>Discard</Button>
          <Button variant="primary" onClick={handleSubmit}>Add Category</Button>
        </div>
      }
    >
      <form className="space-y-4">
        <Input 
          label="Category Name" 
          placeholder="e.g. Office Supplies" 
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          required
        />
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea 
            className="w-full bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm p-4 outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 min-h-[80px] transition-all"
            placeholder="What does this category cover?"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};

export default CreateExpenseCategoryModal;



