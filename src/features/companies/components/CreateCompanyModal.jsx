import React, { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Checkbox from '../../../components/ui/Checkbox';
import { useDispatch } from 'react-redux';
import { createCompany } from '../../../store/slices/companySlice';
import { INDIAN_STATES } from '../../../constants/parties';
import { companyService } from '../services/companyService';

const CreateCompanyModal = ({ isOpen, onClose }) => {
    const dispatch = useDispatch();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        gstin: '',
        isUnregistered: false,
        address: '',
        city: '',
        state: 'Maharashtra',
        type: 'Retail',
        currency: 'INR',
        financialYearStart: '2026-04-01',
        logoUrl: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const companyPayload = {
            name: formData.name,
            gstin: formData.isUnregistered ? 'Unregistered' : formData.gstin,
            address: `${formData.address}, ${formData.city}, ${formData.state}`,
            type: formData.type,
            currency: formData.currency,
            financialYearStart: formData.financialYearStart,
            logoUrl: formData.logoUrl || 'default_logo.png' // Backend considers empty string falsey in validator
        };

        try {
            // 1. Local context update

            console.log(companyPayload);


            // 2. API call to backend (via Redux Thunk)
            await dispatch(createCompany(companyPayload)).unwrap();

            onClose();
            // Reset form
            setFormData({
                name: '',
                gstin: '',
                isUnregistered: false,
                address: '',
                city: '',
                state: 'Maharashtra',
                type: 'Retail',
                currency: 'INR',
                financialYearStart: '2026-04-01',
                logoUrl: ''
            });
        } catch (error) {
            console.error('Failed to sync company with backend:', error);
            // We still close and reset since we added to local context for now
            onClose();
            setFormData({
                name: '',
                gstin: '',
                isUnregistered: false,
                address: '',
                city: '',
                state: 'Maharashtra',
                type: 'Retail',
                currency: 'INR',
                financialYearStart: '2026-04-01',
                logoUrl: ''
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Company"
            size="lg"
            footer={
                <div className="flex justify-end gap-3 w-full">
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!formData.name || isSubmitting}>
                        {isSubmitting ? 'Establishing...' : 'Establish Workspace'}
                    </Button>
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <Input
                        label="Business / Company Name"
                        placeholder="e.g. Sahil Enterprises"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />

                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 items-end ${formData.isUnregistered ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        <Input
                            label="GSTIN Number"
                            placeholder="27AABCU1234F1Z1"
                            value={formData.gstin}
                            disabled={formData.isUnregistered}
                            onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                            required={!formData.isUnregistered}
                        />
                        <div className="pb-3 border-l border-slate-200 dark:border-slate-800 pl-4">
                            <Checkbox
                                label="Business is GST Unregistered"
                                checked={formData.isUnregistered}
                                onChange={() => setFormData({ ...formData, isUnregistered: !formData.isUnregistered })}
                                disabled={formData.gstin.length > 0}
                            />
                        </div>
                    </div>

                    <Input
                        label="Full Business Address"
                        placeholder="Shop No, Street, Landmark"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="City"
                            placeholder="Mumbai"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            required
                        />
                        <Select
                            label="State"
                            value={formData.state}
                            options={INDIAN_STATES.map((state) => ({ label: state, value: state }))}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Select
                            label="Business Type"
                            value={formData.type}
                            options={["Retail", "Service", "Manufacturing", "Wholesale", "Services"].map(t => ({ label: t, value: t }))}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            required
                        />
                        <Select
                            label="Currency"
                            value={formData.currency}
                            options={['INR', 'USD', 'EUR', 'GBP', 'AUD'].map(c => ({ label: c, value: c }))}
                            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Financial Year Start"
                            type="date"
                            value={formData.financialYearStart}
                            onChange={(e) => setFormData({ ...formData, financialYearStart: e.target.value })}
                            required
                        />
                        <Input
                            label="Logo URL"
                            placeholder="https://example.com/logo.png"
                            value={formData.logoUrl}
                            onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                            required
                        />
                    </div>
                </div>

                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary text-xl">info</span>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        Creating a new company will set up a fresh workspace for all your billing, inventory, and accounting records. You can switch between companies from the sidebar.
                    </p>
                </div>
            </form>
        </Modal>
    );
};

export default CreateCompanyModal;

