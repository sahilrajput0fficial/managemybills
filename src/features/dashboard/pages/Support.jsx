import React, { useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const Support = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [openFaq, setOpenFaq] = useState(null);

    const categories = [
        { title: 'Getting Started', icon: 'rocket_launch', desc: 'New to the platform? Learn the basics here.' },
        { title: 'Billing & Account', icon: 'credit_card', desc: 'Manage your subscription and payments.' },
        { title: 'GST & Compliance', icon: 'account_balance', desc: 'Filing, returns, and tax regulations.' },
        { title: 'Technical Help', icon: 'settings_suggest', desc: 'Troubleshooting and API documentation.' }
    ];

    const faqs = [
        { q: 'How do I generate a GST-compliant invoice?', a: 'Navigate to Sales > Invoices and click "New Invoice". Fill in the customer details and items; our system will automatically calculate the GST based on the HSN codes provided.' },
        { q: 'Can I import my existing product list?', a: 'Yes, go to Utilities > Import Data to upload your items via CSV or Excel templates.' },
        { q: 'What happens to my data if I cancel my subscription?', a: 'You can download all your data via the Export tool. We keep your records in a dormant state for 12 months before permanent deletion.' },
        { q: 'How secure is my business data?', a: 'We use enterprise-grade AES-256 encryption and multi-region backups to ensure your data is always safe and accessible.' }
    ];

    const toggleFaq = (idx) => {
        setOpenFaq(openFaq === idx ? null : idx);
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 text-left">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>Support</span>
                <span className="material-symbols-outlined text-xs">chevron_right</span>
                <span className="text-slate-900 dark:text-white">Help Center</span>
            </nav>

            {/* Hero Section */}
            <div className="bg-slate-900 dark:bg-slate-950 rounded-[2rem] p-10 text-center space-y-8 relative overflow-hidden shadow-2xl">
                <div className="space-y-3 relative z-10">
                    <h1 className="text-4xl font-black text-white tracking-tight">How can we help you today?</h1>
                    <p className="text-slate-400 text-sm max-w-xl mx-auto">Search our knowledge base or reach out to our dedicated support team for assistance with your business needs.</p>
                </div>
                <div className="max-w-2xl mx-auto relative z-10">
                    <div className="relative group">
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Describe your issue or ask a question..."
                            className="h-14 pl-12 pr-4 rounded-2xl border-0 ring-1 ring-slate-800 bg-slate-800/50 text-white placeholder:text-slate-500 focus:ring-primary focus:bg-slate-800 transition-all text-sm"
                        />
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">search</span>
                    </div>
                </div>
                {/* Decoration */}
                <div className="absolute -top-24 -right-24 size-64 bg-primary/20 blur-[100px] pointer-events-none"></div>
                <div className="absolute -bottom-24 -left-24 size-64 bg-secondary/10 blur-[100px] pointer-events-none"></div>
            </div>

            {/* Categories */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.map((cat, idx) => (
                    <Card key={idx} className="p-6 hover:border-primary/30 transition-all group cursor-pointer relative overflow-hidden border-slate-200 shadow-sm bg-white">
                        <div className="space-y-4 relative z-10">
                            <div className="size-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-sm">
                                <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase">{cat.title}</h4>
                                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{cat.desc}</p>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Support Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Contact Section */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Submit a Ticket</h3>
                    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Name</label>
                                <Input placeholder="Sahil Rajput" className="h-11" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                <Input placeholder="sahil@example.com" className="h-11" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Issue Subject</label>
                            <Input placeholder="Unable to sync GST portal" className="h-11" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Message Detail</label>
                            <textarea
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900 p-4 text-xs font-medium min-h-[120px] focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                placeholder="Describe your problem in detail..."
                            ></textarea>
                        </div>
                        <Button variant="primary" className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]">Send Support Request</Button>
                    </div>
                </div>

                {/* FAQ & Quick Contact */}
                <div className="space-y-8">
                    <div className="space-y-4">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Common Questions</h3>
                        <div className="space-y-3">
                            {faqs.map((faq, idx) => (
                                <div key={idx} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden active:scale-[0.98] transition-all">
                                    <button
                                        onClick={() => toggleFaq(idx)}
                                        className="w-full px-5 py-4 flex items-center justify-between text-left group"
                                    >
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">{faq.q}</span>
                                        <span className={`material-symbols-outlined text-sm text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}>expand_more</span>
                                    </button>
                                    <div className={`px-5 transition-all duration-300 overflow-hidden ${openFaq === idx ? 'max-h-40 pb-5 opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{faq.a}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-3xl p-6 space-y-4">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Direct Contact</h4>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="size-8 rounded-lg bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-primary">
                                    <span className="material-symbols-outlined text-sm">mail</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">Email Us</span>
                                    <span className="text-[11px] font-black text-slate-900 dark:text-white leading-none">support@managemybills.com</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="size-8 rounded-lg bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-primary">
                                    <span className="material-symbols-outlined text-sm">headset_mic</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">Call Center</span>
                                    <span className="text-[11px] font-black text-slate-900 dark:text-white leading-none">+91 1800-442-900</span>
                                </div>
                            </div>
                        </div>
                        <div className="pt-2">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest text-center italic">Mon - Sat | 09:00 AM - 08:00 PM IST</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Support;



