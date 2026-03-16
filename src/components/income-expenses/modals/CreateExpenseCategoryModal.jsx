import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Input from '../../ui/Input';

const CreateExpenseCategoryModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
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
