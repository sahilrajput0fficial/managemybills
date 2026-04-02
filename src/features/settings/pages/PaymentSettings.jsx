import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Badge from '../../../components/ui/Badge';

const PaymentSettings = () => {
    const navigate = useNavigate();
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            setIsSaving(false);
            alert('Payment settings updated!');
        }, 800);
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
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Payment Settings</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Configure bank accounts and digital payment methods for your invoices.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => navigate('/settings')}>Discard</Button>
                    <Button className="px-8" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Update Profile'}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* Bank Account Section */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-primary">account_balance</span>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Primary Bank Account</h3>
                        </div>
                        <Badge variant="subtle" className="bg-emerald-500/10 text-emerald-500 border-none">ACTIVE</Badge>
                    </div>

                    <div className="space-y-4 relative z-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Account Holder Name" placeholder="Sahil Rajput" />
                            <Input label="Bank Name" placeholder="HDFC Bank" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Account Number" placeholder="XXXXXXXXXXXX" />
                            <Input label="IFSC Code" placeholder="HDFC0001234" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Account Type" placeholder="Current Account" />
                            <Input label="Branch Name" placeholder="Main Branch, Mumbai" />
                        </div>
                    </div>

                    <div className="absolute top-4 right-4 opacity-[0.03] pointer-events-none">
                        <span className="material-symbols-outlined text-[140px]">account_balance</span>
                    </div>
                </Card>

                {/* UPI & Digital Payments */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <span className="material-symbols-outlined text-primary">qr_code_2</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Digital Payments (UPI)</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                            <div className="space-y-4">
                                <Input label="UPI ID" placeholder="business@upi" icon="alternate_email" />
                                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Auto-Generation</p>
                                    <p className="text-xs text-slate-500 leading-relaxed">Your QR code will be dynamically generated on every invoice using this UPI ID.</p>
                                </div>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl aspect-square max-w-[160px] flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 mx-auto">
                                <span className="material-symbols-outlined text-4xl text-slate-300">qr_code_scanner</span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Terms and Notes */}
                <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <span className="material-symbols-outlined text-primary">edit_note</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Standard Payment Terms</h3>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Terms & Conditions (Visible on Invoices)</label>
                        <textarea
                            className="w-full h-32 rounded-xl border-0 bg-slate-100 dark:bg-slate-800 p-4 text-sm font-medium focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white resize-none placeholder-slate-400"
                            placeholder="Add your payment terms here..."
                            defaultValue="1. Payments should be made within 15 days of invoice date.
2. Please include invoice number in payment remarks.
3. Goods once sold will not be taken back."
                        />
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default PaymentSettings;



