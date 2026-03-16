import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Select from '../ui/Select';
import Checkbox from '../ui/Checkbox';
import { useCompany } from '../../context/CompanyContext';

const CreateCompanyModal = ({ isOpen, onClose }) => {
    const { addCompany } = useCompany();
    const [formData, setFormData] = useState({
        name: '',
        gst: '',
        isUnregistered: false,
        address: '',
        city: '',
        state: 'Maharashtra'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        addCompany({
            name: formData.name,
            gst: formData.isUnregistered ? 'Unregistered' : formData.gst,
            address: `${formData.address}, ${formData.city}, ${formData.state}`,
            type: 'General Business'
        });
        onClose();
        // Reset form
        setFormData({
            name: '',
            gst: '',
            isUnregistered: false,
            address: '',
            city: '',
            state: 'Maharashtra'
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Company"
            size="lg"
            footer={
                <div className="flex justify-end gap-3 w-full">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!formData.name}>Establish Workspace</Button>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <Input
                            label="GSTIN Number"
                            placeholder="27AABCU1234F1Z1"
                            value={formData.gst}
                            disabled={formData.isUnregistered}
                            onChange={(e) => setFormData({ ...formData, gst: e.target.value })}
                        />
                        <div className="pb-3 border-l border-slate-200 dark:border-slate-800 pl-4">
                            <Checkbox
                                label="Business is GST Unregistered"
                                checked={formData.isUnregistered}
                                onChange={(checked) => setFormData({ ...formData, isUnregistered: checked })}
                            />
                        </div>
                    </div>

                    <Input
                        label="Full Business Address"
                        placeholder="Shop No, Street, Landmark"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="City"
                            placeholder="Mumbai"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        />
                        <Select
                            label="State"
                            value={formData.state}
                            options={[
                                { label: 'Maharashtra', value: 'Maharashtra' },
                                { label: 'Delhi', value: 'Delhi' },
                                { label: 'Gujarat', value: 'Gujarat' },
                                { label: 'Karnataka', value: 'Karnataka' },
                                { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
                            ]}
                            onChange={(val) => setFormData({ ...formData, state: val })}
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
