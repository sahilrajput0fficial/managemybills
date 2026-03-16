import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Switch from '../components/ui/Switch';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';

const BillingPlan = () => {
    const [isAnnual, setIsAnnual] = useState(true);

    const pricingPlans = [
        {
            name: 'Standard',
            monthlyPrice: 0,
            annualPrice: 0,
            description: 'Perfect for small businesses starting their digital journey.',
            features: ['Up to 50 Invoices/mo', 'Single User Access', 'Basic Tax Reports', 'Email Support'],
            isCurrent: false,
            primary: false
        },
        {
            name: 'Professional',
            monthlyPrice: 35,
            annualPrice: 29,
            description: 'Advanced features for growing companies and teams.',
            features: ['Unlimited Invoices', 'Multi-User Access (5)', 'Advanced Analytics', 'Priority Support', 'Custom Branding'],
            isCurrent: true,
            primary: true
        },
        {
            name: 'Enterprise',
            monthlyPrice: 'Custom',
            annualPrice: 'Custom',
            description: 'Tailored solutions for large scale organizations.',
            features: ['Custom API Access', 'Infinite Users', 'Dedicated Manager', 'On-premise Options', 'SLA Guarantee'],
            isCurrent: false,
            primary: false
        }
    ];

    const usageMetrics = [
        { label: 'Invoices Sent', used: 156, total: 500, icon: 'receipt_long', color: 'bg-blue-500' },
        { label: 'Active Customers', used: 42, total: 100, icon: 'person', color: 'bg-emerald-500' },
        { label: 'Cloud Storage', used: 2.4, total: 5, unit: 'GB', icon: 'cloud', color: 'bg-amber-500' }
    ];

    const billingHistory = [
        { id: 'INV-BILL-003', date: '01 Mar 2026', desc: 'Professional Plan - Annual', amount: '$290.00', status: 'paid' },
        { id: 'INV-BILL-002', date: '01 Mar 2025', desc: 'Professional Plan - Annual', amount: '$290.00', status: 'paid' },
        { id: 'INV-BILL-001', date: '15 Feb 2024', desc: 'Standard Plan - Monthly', amount: '$0.00', status: 'paid' }
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10 text-left">
            {/* Header & Breadcrumb */}
            <div className="space-y-2">
                <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <span>Account</span>
                    <span className="material-symbols-outlined text-xs">chevron_right</span>
                    <span className="text-slate-900 dark:text-white">Billing & Plan</span>
                </nav>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Billing & subscription</h1>
            </div>

            {/* Hero Section: Active Plan Status */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 dark:bg-slate-950 p-10 text-white shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
                    <div className="space-y-6 max-w-2xl">
                        <div className="flex items-center gap-3">
                            <div className="size-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary backdrop-blur-md">
                                <span className="material-symbols-outlined text-3xl font-black italic">star</span>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80 leading-none">Your Current Plan</span>
                                <h2 className="text-3xl font-black tracking-tight leading-none uppercase italic">Professional Plan</h2>
                            </div>
                        </div>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed">
                            Your Professional Plan includes advanced analytics, multi-user support, and priority help desk access. 
                            Your next renewal is on <span className="text-white font-bold">March 01, 2027</span>.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-2">
                            <Button variant="primary" className="h-11 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20">Manage Plan</Button>
                            <Button variant="outline" className="h-11 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-white">View Invoice</Button>
                        </div>
                    </div>
                    
                    {/* Compact Usage Stats in Hero */}
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl w-full md:w-80 space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-white/10 pb-3">Usage This Month</h4>
                        <div className="space-y-5">
                            {usageMetrics.map((metric, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex items-center justify-between text-[11px] font-black uppercase">
                                        <span className="text-slate-400">{metric.label}</span>
                                        <span className="text-white">{metric.used}{metric.unit || ''} / {metric.total}{metric.unit || ''}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full ${metric.color} rounded-full transition-all duration-1000 ease-out`}
                                            style={{ width: `${(metric.used / metric.total) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                {/* Decorative background effects */}
                <div className="absolute -top-20 -right-20 size-80 bg-primary/10 blur-[100px] pointer-events-none rounded-full"></div>
                <div className="absolute -bottom-20 -left-20 size-80 bg-secondary/5 blur-[100px] pointer-events-none rounded-full"></div>
            </div>

            {/* Pricing Section */}
            <div className="space-y-8 pt-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-1">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Expand Your Potential</h3>
                        <p className="text-sm text-slate-500 font-medium">Choose a plan that scales with your business ambitions.</p>
                    </div>
                    
                    {/* Period Toggle */}
                    <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 self-start md:self-auto">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-4 transition-colors ${!isAnnual ? 'text-[#372fa2]' : 'text-slate-400'}`}>Monthly</span>
                        <Switch 
                            checked={isAnnual} 
                            onChange={setIsAnnual} 
                        />
                        <div className="flex items-center gap-2 pr-4">
                            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isAnnual ? 'text-[#372fa2]' : 'text-slate-400'}`}>Annually</span>
                            <Badge variant="paid" className="text-[8px] px-2 py-0.5 whitespace-nowrap">Save 20%</Badge>
                        </div>
                    </div>
                </div>

                {/* Pricing Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {pricingPlans.map((plan, idx) => {
                        const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
                        return (
                            <Card 
                                key={idx} 
                                className={`p-8 flex flex-col gap-8 relative transition-all duration-500 group ${plan.primary ? 'ring-2 ring-primary shadow-2xl scale-[1.02] bg-white dark:bg-slate-900' : 'bg-slate-50/50 hover:bg-white hover:shadow-xl dark:bg-slate-900/50'}`}
                            >
                                {plan.primary && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#372fa2] text-white text-[9px] font-black uppercase px-6 py-2 rounded-full tracking-[0.2em] shadow-lg">Most Popular</div>
                                )}
                                
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-primary transition-colors">{plan.name}</h4>
                                        <p className="text-[11px] font-medium text-slate-500 leading-relaxed min-h-[32px]">{plan.description}</p>
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
                                            {typeof price === 'number' ? `$${price}` : price}
                                        </span>
                                        {typeof price === 'number' && (
                                            <span className="text-xs font-bold text-slate-400 uppercase">/mo</span>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4 flex-1">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-2">What's Included</div>
                                    <div className="space-y-3.5">
                                        {plan.features.map((feature, fidx) => (
                                            <div key={fidx} className="flex items-start gap-3">
                                                <div className="size-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                                    <span className="material-symbols-outlined text-emerald-500 text-[14px] font-black">check</span>
                                                </div>
                                                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-tight">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Button 
                                    variant={plan.isCurrent ? 'outline' : plan.primary ? 'primary' : 'outline'} 
                                    className={`w-full h-12 rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-lg transition-transform active:scale-95 ${plan.isCurrent ? 'opacity-50 cursor-default' : ''}`}
                                    disabled={plan.isCurrent}
                                >
                                    {plan.isCurrent ? 'Current Active Plan' : plan.name === 'Enterprise' ? 'Contact Sales' : `Get ${plan.name} Plan`}
                                </Button>
                            </Card>
                        );
                    })}
                </div>
            </div>

            {/* Transaction History */}
            <div className="space-y-6 pt-10">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest px-1">Order history</h3>
                    <Button variant="outline" className="h-8 px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest border-slate-200">Export All</Button>
                </div>
                
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <Table>
                        <THead>
                            <TR className="bg-slate-50/50 dark:bg-slate-800/50">
                                <TH className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Billing Date</TH>
                                <TH className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Description</TH>
                                <TH className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</TH>
                                <TH className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TH>
                                <TH className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Action</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {billingHistory.map((row) => (
                                <TR key={row.id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/30 transition-colors group">
                                    <TD className="px-8 py-5">
                                        <span className="text-xs font-bold text-slate-500 group-hover:text-slate-900 transition-colors">{row.date}</span>
                                    </TD>
                                    <TD className="px-8 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black text-slate-900 dark:text-white">{row.desc}</span>
                                            <span className="text-[10px] text-slate-400 font-bold tracking-widest">{row.id}</span>
                                        </div>
                                    </TD>
                                    <TD className="px-8 py-5">
                                        <span className="text-sm font-black text-slate-900 dark:text-white">{row.amount}</span>
                                    </TD>
                                    <TD className="px-8 py-5">
                                        <Badge variant={row.status} className="h-6 px-3 rounded-lg text-[9px] font-black">{row.status}</Badge>
                                    </TD>
                                    <TD className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-primary hover:text-white transition-all text-slate-400">
                                                <span className="material-symbols-outlined text-[18px]">download</span>
                                            </button>
                                            <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition-all text-slate-400">
                                                <span className="material-symbols-outlined text-[18px]">visibility</span>
                                            </button>
                                        </div>
                                    </TD>
                                </TR>
                            ))}
                        </TBody>
                    </Table>
                </div>
            </div>
        </div>
    );
};

export default BillingPlan;
