import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCompany } from '../../context/CompanyContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

const WorkspaceSettings = () => {
    const navigate = useNavigate();
    const { activeCompany, updateCompany } = useCompany();
    const [formData, setFormData] = useState({ ...activeCompany });
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            updateCompany(activeCompany.id, formData);
            setIsSaving(false);
            alert('Settings saved successfully!');
        }, 1000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 text-left">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
                <div className="flex items-start gap-4">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => navigate('/settings')}
                        className="mt-1 h-10 w-10 p-0 rounded-xl"
                    >
                        <span className="material-symbols-outlined font-bold">arrow_back</span>
                    </Button>
                    <div className="space-y-1">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Workspace Settings</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Manage identity, branding and legal identifiers for <span className="text-primary font-bold italic">{activeCompany.name}</span>.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => navigate('/settings')}>Discard</Button>
                    <Button className="px-8" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Configuration'}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* Branding Section */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <span className="material-symbols-outlined text-primary">palette</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Identity & Branding</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="size-28 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2 group cursor-pointer hover:border-primary transition-colors shrink-0">
                                <span className="material-symbols-outlined text-2xl text-slate-400 group-hover:text-primary transition-colors">add_a_photo</span>
                                <span className="text-[9px] font-bold text-slate-400 group-hover:text-primary uppercase tracking-widest text-center">Update Logo</span>
                            </div>
                            <div className="flex-1 space-y-4 w-full">
                                <Input
                                    label="Business Legal Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Input
                                        label="Business Type"
                                        placeholder="e.g. Retailer"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    />
                                    <Input
                                        label="Financial Year"
                                        defaultValue="2025-2026"
                                        disabled
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Legal & Compliance */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <span className="material-symbols-outlined text-primary">gavel</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Legal & Compliance</h3>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="GSTIN Number"
                                value={formData.gst}
                                onChange={(e) => setFormData({ ...formData, gst: e.target.value })}
                                icon="verified"
                            />
                            <Input
                                label="PAN Card"
                                placeholder="ABCDE1234F"
                                icon="badge"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Tax Regime"
                                options={[
                                    { label: 'Regular (GST)', value: 'regular' },
                                    { label: 'Composition Scheme', value: 'composition' },
                                    { label: 'Unregistered', value: 'unregistered' }
                                ]}
                            />
                            <Input
                                label="MSME Udyam Number"
                                placeholder="UDYAM-MH-00-00000"
                            />
                        </div>
                    </div>
                </Card>

                {/* Contact & Location */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <span className="material-symbols-outlined text-primary">location_on</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Location & Contact</h3>
                    </div>

                    <div className="space-y-4">
                        <Input
                            label="Registered Office Address"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            icon="map"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Official Phone"
                                placeholder="+91 00000 00000"
                                icon="call"
                            />
                            <Input
                                label="Official Email"
                                placeholder="contact@business.com"
                                icon="mail"
                            />
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default WorkspaceSettings;
