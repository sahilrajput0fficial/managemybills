import React, { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const AddTransferModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    fromId: '',
    toId: '',
    status: 'Pending'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    console.log('Initiating Transfer:', formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Initiate Stock Transfer"
      maxWidth="max-w-2xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10">Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20">Initiate Transfer</Button>
        </div>
      }
    >
      <div className="space-y-8 py-2">
        <div className="grid grid-cols-2 gap-6">
          <Input 
            label="Transfer Date" 
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            className="h-11 text-xs"
          />
          <Select 
            label="Transfer Status" 
            name="status"
            value={formData.status}
            onChange={handleChange}
            options={[
              { label: 'Pending', value: 'Pending' },
              { label: 'In Transit', value: 'In Transit' },
              { label: 'Completed', value: 'Completed' }
            ]} 
            className="h-11"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-4">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Source Location</h3>
            <Select 
              label="From Godown" 
              name="fromId"
              value={formData.fromId}
              onChange={handleChange}
              options={[
                { label: 'Select Source', value: '' },
                { label: 'Main Warehouse', value: '1' },
                { label: 'City Storage A', value: '2' }
              ]} 
              className="h-11"
            />
          </div>
          <div className="space-y-4">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Destination Location</h3>
            <Select 
              label="To Godown" 
              name="toId"
              value={formData.toId}
              onChange={handleChange}
              options={[
                { label: 'Select Destination', value: '' },
                { label: 'City Storage A', value: '2' },
                { label: 'Main Warehouse', value: '1' }
              ]} 
              className="h-11"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-4">Transfer Items</h3>
          <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
            <span className="material-symbols-outlined text-slate-300 text-4xl mb-3">list_alt_add</span>
            <p className="text-sm text-slate-500 font-medium">Add items to include in this transfer</p>
            <Button variant="outline" className="mt-4 h-9 px-4 text-xs font-bold">Add Item</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AddTransferModal;



