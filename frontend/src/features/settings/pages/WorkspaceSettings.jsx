import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectActiveCompany, updateCompany, setActiveCompanyId } from '../../../store/slices/companySlice.js';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import CreateCompanyModal from "../../companies/components/CreateCompanyModal.jsx";
import ImageUploader from '../../../components/ui/ImageUploader.jsx';
import { uploadCompanyLogo } from '../../../lib/supabaseStorage.js';

const WorkspaceSettings = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const activeCompany = useSelector(selectActiveCompany);
    const { companies } = useSelector(state => state.company);
    const [formData, setFormData] = useState({ ...activeCompany });
    const [isSaving, setIsSaving] = useState(false);
    const [isLogoUploading, setIsLogoUploading] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newWorkspaceData, setNewWorkspaceData] = useState({
        name: '',
        type: 'Retail',
        gstin: '',
        address: ''
    });

    // Sync formData when activeCompany changes (switching workspaces)
    useEffect(() => {
        if (activeCompany) {
            setFormData({
                name: activeCompany.name || '',
                type: activeCompany.type || '',
                gstin: activeCompany.gstin || '',
                address: activeCompany.address || '',
                logoUrl: activeCompany.logoUrl || '',
                currency: activeCompany.currency || 'INR',
                financialYearStart: activeCompany.financialYearStart || '2026-04-01'
            });
        }
    }, [activeCompany]);

    const handleLogoUpload = async (file) => {
        if (!activeCompany?.id) {
            alert('Please save your company first before uploading a logo.');
            return;
        }
        setIsLogoUploading(true);
        try {
            const publicUrl = await uploadCompanyLogo(file, activeCompany.id);
            setFormData((prev) => ({ ...prev, logoUrl: publicUrl }));
        } catch (err) {
            console.error('Logo upload failed:', err);
            alert('Logo upload failed: ' + err.message);
        } finally {
            setIsLogoUploading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Ensure payload has everything validator needs
            const updatePayload = {
                name: formData.name,
                gstin: formData.gstin,
                address: formData.address,
                logoUrl: formData.logoUrl || 'default_logo.png', // Fallback for backend empty checks
                type: formData.type,
                currency: formData.currency,
                financialYearStart: formData.financialYearStart
            };

            await dispatch(updateCompany({
                id: activeCompany.id || activeCompany._id,
                updates: updatePayload
            })).unwrap();
            alert('Settings saved successfully!');
        } catch (error) {
            console.error(error);
            alert('Failed to save settings. Please ensure all required fields are filled.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSwitchWorkspace = (id) => {
        dispatch(setActiveCompanyId(id));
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
                        <p className="text-xs text-slate-500 mt-0.5">Manage identity, branding and legal identifiers for <span className="text-primary font-bold italic">{activeCompany?.name || 'your business'}</span>.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => navigate('/settings')}>Discard</Button>
                    <Button className="px-8" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Configuration'}
                    </Button>
                </div>
            </div>

            {/* Workspace Switcher */}
            <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary">business_center</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Switch Workspace</h3>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        <span className="material-symbols-outlined text-sm">add</span>
                        Create New
                    </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {companies.map((company) => (
                        <button
                            key={company.id || company._id}
                            onClick={() => handleSwitchWorkspace(company.id || company._id)}
                            className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${activeCompany.id === company.id
                                ? 'border-primary bg-primary/5 ring-4 ring-primary/5'
                                : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:border-slate-200 dark:hover:border-slate-700'
                                }`}
                        >
                            <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-black text-lg ${activeCompany.id === company.id
                                ? 'bg-primary text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                }`}>
                                {company?.logoUrl ? (
                                    <img
                                        src={company.logoUrl}
                                        alt="Logo"
                                        className="w-full h-full object-cover rounded-xl"
                                    />
                                ) : (
                                    <span className="material-symbols-outlined font-bold">{company.name.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className={`font-bold truncate ${activeCompany.id === company.id ? 'text-primary' : 'text-slate-900 dark:text-white'
                                    }`}>
                                    {company.name}
                                </p>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold truncate">
                                    {company.type || 'Business'}
                                </p>
                            </div>
                            {activeCompany.id === company.id && (
                                <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                            )}
                        </button>
                    ))}
                </div>
            </Card>

            <div className="grid grid-cols-1 gap-6">
                {/* Branding Section */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <span className="material-symbols-outlined text-primary">palette</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Identity & Branding</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            {/* Company Logo Upload */}
                            <div className="flex flex-col items-center gap-2 shrink-0">
                                <ImageUploader
                                    currentImageUrl={
                                        formData.logoUrl && formData.logoUrl !== 'default_logo.png'
                                            ? formData.logoUrl
                                            : null
                                    }
                                    onUpload={handleLogoUpload}
                                    isUploading={isLogoUploading}
                                    shape="square"
                                    size="h-28 w-28"
                                    placeholder={
                                        <>
                                            <span className="material-symbols-outlined text-2xl text-slate-400 group-hover:text-primary transition-colors">add_a_photo</span>
                                            <span className="text-[9px] font-bold text-slate-400 group-hover:text-primary uppercase tracking-widest text-center">Upload Logo</span>
                                        </>
                                    }
                                />
                                <p className="text-[10px] text-slate-500 text-center max-w-[8rem] leading-relaxed">
                                    Click or drag to upload company logo
                                </p>

                                {formData.logoUrl && formData.logoUrl !== 'default_logo.png' && (
                                    <button
                                        type="button"
                                        onClick={() => setFormData(p => ({ ...p, logoUrl: '' }))}
                                        className="mt-2 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/40 transition-all group shadow-sm"
                                        title="Remove logo"
                                    >
                                        <span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">delete</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider">Remove Logo</span>
                                    </button>
                                )}
                            </div>

                            <div className="flex-1 space-y-4 w-full">
                                <Input
                                    label="Business Legal Name"
                                    value={formData.name || ''}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Select
                                        label="Business Type"
                                        value={formData.type || ''}
                                        options={["Retail", "Service", "Manufacturing", "Wholesale", "Services"].map(t => ({ label: t, value: t }))}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Select
                                        label="Currency"
                                        value={formData.currency || 'INR'}
                                        options={['INR', 'USD', 'EUR', 'GBP', 'AUD'].map(c => ({ label: c, value: c }))}
                                        onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label="Financial Year Start"
                                        type="date"
                                        defaultValue="2025-04-01"
                                        value={formData.financialYearStart || ''}
                                        onChange={(e) => setFormData({ ...formData, financialYearStart: e.target.value })}
                                        required
                                    />
                                </div>
                                {/* Read-only logo URL display */}
                                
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
                                value={formData.gstin || ''}
                                onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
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
                            value={formData.address || ''}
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

            {/* Create New Workspace Modal */}
            <CreateCompanyModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />

        </div>
    );
};

export default WorkspaceSettings;



