import React, { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { useDispatch, useSelector } from 'react-redux';
import { addModel, fetchBrands } from '../../../store/slices/itemsSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';

const AddModelModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { brands, loading } = useSelector(state => state.items);
  const activeCompany = useSelector(selectActiveCompany);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    status: 'Active'
  });

  React.useEffect(() => {
    if (isOpen && brands.length === 0 && activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchBrands({ companyId, page: 1, limit: 100 }));
    }
  }, [isOpen, brands.length, dispatch, activeCompany]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.name) return;
    try {
      await dispatch(addModel(formData)).unwrap();
      setFormData({ name: '', brand: '', status: 'Active' });
      onClose();
    } catch (error) {
      console.error('Failed to add model:', error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Model"
      maxWidth="max-w-lg"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} className="px-6 h-10" disabled={loading}>Cancel</Button>
          <Button onClick={handleSave} className="px-8 h-10 shadow-md shadow-primary/20" loading={loading} disabled={loading}>
            {loading ? 'Saving...' : 'Save Model'}
          </Button>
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
            ...brands.map(b => ({ label: b.name, value: b.name }))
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



