import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

const SettingsOverview = () => {
    const navigate = useNavigate();

    const sections = [
        {
            title: 'Workspace Settings',
            description: 'Configure your company profile, branding, logo, and GST details.',
            icon: 'workspaces',
            path: '/settings/workspace',
            color: 'blue'
        },
        {
            title: 'Payment Settings',
            description: 'Set up bank accounts, UPI IDs, and default payment terms for invoices.',
            icon: 'credit_card',
            path: '/settings/payments',
            color: 'emerald'
        },
        {
            title: 'Staff Management',
            description: 'Manage team members, roles, and access permissions for your workspace.',
            icon: 'manage_accounts',
            path: '/settings/staff',
            color: 'amber'
        },
        {
            title: 'Invoice Templates',
            description: 'Customize invoice themes, fonts, colors, and layout configurations.',
            icon: 'description',
            path: '/settings/templates',
            color: 'violet'
        },
        {
            title: 'Business Profile',
            description: 'Update public business information and communication preferences.',
            icon: 'business',
            path: '/settings/profile',
            color: 'rose'
        },
        {
            title: 'Audit Logs',
            description: 'Track system activity, user logins, and critical data changes.',
            icon: 'history_edu',
            path: '/settings/audit-logs',
            color: 'slate'
        }
    ];

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 text-left">
            {/* Standard Header */}
            <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Settings Center</h2>
                <p className="text-xs text-slate-500 mt-0.5">Configure and manage every aspect of your business ecosystem from one central hub.</p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sections.map((section) => (
                    <Card 
                        key={section.path}
                        className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800 group hover:border-primary/30 transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between min-h-[220px]"
                        onClick={() => navigate(section.path)}
                    >
                        <div className="space-y-4 relative z-10">
                            <div className={`size-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm shrink-0 font-bold ${
                                section.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' :
                                section.color === 'emerald' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400' :
                                section.color === 'amber' ? 'bg-amber-100 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' :
                                section.color === 'rose' ? 'bg-rose-100 text-rose-600 dark:bg-rose-400/10 dark:text-rose-400' :
                                section.color === 'violet' ? 'bg-secondary/10 text-secondary' :
                                'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                            }`}>
                                <span className="material-symbols-outlined text-2xl">{section.icon}</span>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight uppercase">{section.title}</h3>
                                <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                                    {section.description}
                                </p>
                            </div>
                        </div>

                        <div onClick={() => navigate(section.path)} className="cursor-pointer flex items-center gap-2 mt-4 text-primary font-bold text-[10px] uppercase tracking-widest relative z-10">
                            Configure
                            <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_right_alt</span>
                        </div>

                        {/* Background Decoration */}
                        <div className="absolute -bottom-4 -right-4 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700 pointer-events-none">
                            <span className="material-symbols-outlined text-[100px]">{section.icon}</span>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Support Banner */}
            <Card className="p-8 bg-slate-900 dark:bg-slate-900/80 rounded-2xl text-white flex flex-col md:flex-row items-center justify-between gap-8 group overflow-hidden relative shadow-lg mt-8 border-0">
                <div className="relative z-10 space-y-3 max-w-xl">
                    <h4 className="text-lg font-bold">Need a specialized configuration?</h4>
                    <p className="text-slate-400 text-xs leading-relaxed">Our enterprise integration team can help set up custom workflows, API hooks, and multi-tenant structures tailored for your specific scale.</p>
                </div>
                <Button variant="secondary" className="bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs uppercase tracking-widest h-12 px-8 rounded-xl relative z-10">Contact Support</Button>
                
                <div className="absolute top-0 right-0 p-8 opacity-5 transition-transform group-hover:scale-110">
                    <span className="material-symbols-outlined text-8xl">support_agent</span>
                </div>
            </Card>
        </div>
    );
};

export default SettingsOverview;



