import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import Switch from '../../../components/ui/Switch';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import apiClient from '../../../api/apiClient';
import { PLAN_LEVELS, FEATURE_KEYS } from '../../../constants/plans';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import usePlan from '../../../hooks/usePlan';

// Human-readable label for feature keys sent via location.state
const FEATURE_LABELS = {
    [FEATURE_KEYS.INVENTORY_MANAGEMENT]: 'Inventory Management',
    [FEATURE_KEYS.DATA_EXPORT_IMPORT]:   'Data Export & Import',
    [FEATURE_KEYS.STAFF_MANAGEMENT]:     'Staff Management',
    [FEATURE_KEYS.ADVANCED_ANALYTICS]:   'Advanced Analytics',
    [FEATURE_KEYS.AUDIT_LOGS]:           'Audit Logs',
    [FEATURE_KEYS.RECYCLE_BIN]:          'Recycle Bin',
    [FEATURE_KEYS.BACKUP_RESTORE]:       'Backup & Restore',
};

const BillingPlan = () => {
    const [isAnnual, setIsAnnual] = useState(true);
    const { user } = useSelector(state => state.auth);
    const activeCompany = useSelector(selectActiveCompany);
    const location = useLocation();
    const { planLevel, userPlan, isPro } = usePlan();

    const [usageData, setUsageData] = useState(null);
    const [usageLoading, setUsageLoading] = useState(true);

    // Context from FeatureGate / SubscriptionGuard redirects
    const restrictedFeature = location.state?.feature;
    const restrictedMessage = location.state?.message;
    const fromPath = location.state?.from?.pathname;

    useEffect(() => {
        const fetchUsage = async () => {
            try {
                setUsageLoading(true);
                const response = await apiClient.get('/subscription/usage');
                if (response.data?.success) {
                    setUsageData(response.data.usage);
                }
            } catch (err) {
                console.error('Failed to fetch usage:', err);
            } finally {
                setUsageLoading(false);
            }
        };

        if (user && activeCompany?.id !== 'default') {
            fetchUsage();
        } else {
            setUsageLoading(false);
        }
    }, [user, activeCompany]);

    // ─────────────────────────────────────────────────────────────────────────
    // Pricing Plans (INR, matching backend config)
    // ─────────────────────────────────────────────────────────────────────────
    const pricingPlans = [
        {
            level: PLAN_LEVELS.FREE,
            name: 'Free',
            tagline: 'Perfect for getting started.',
            monthlyPrice: 0,
            annualPrice: 0,
            currency: '₹',
            features: [
                'Up to 50 Invoices (total)',
                'Up to 100 Customers',
                'Up to 100 Suppliers',
                'Basic Tax Reports',
                'Single User Access',
                'Email Support',
            ],
            isCurrent: planLevel === PLAN_LEVELS.FREE,
            highlight: false,
        },
        {
            level: PLAN_LEVELS.PRO,
            name: 'Pro',
            tagline: 'Unlock everything for growing businesses.',
            monthlyPrice: 499,
            annualPrice: 399,
            currency: '₹',
            features: [
                'Unlimited Invoices',
                'Unlimited Customers & Suppliers',
                'Inventory Management',
                'Data Export & Import (PDF, Excel)',
                'Advanced Analytics & Reports',
                'Staff Management',
                'Audit Logs & Recycle Bin',
                'Backup & Restore',
                'Priority Support',
            ],
            isCurrent: planLevel === PLAN_LEVELS.PRO,
            highlight: true,
        },
        {
            level: -1,
            name: 'Enterprise',
            tagline: 'Tailored for large-scale organizations.',
            monthlyPrice: null,
            annualPrice: null,
            currency: '₹',
            features: [
                'Custom API Access',
                'Unlimited Users & Companies',
                'Dedicated Account Manager',
                'On-premise Deployment Options',
                'Custom Integrations',
                'SLA Guarantee (99.9%)',
            ],
            isCurrent: false,
            highlight: false,
        },
    ];

    // ─────────────────────────────────────────────────────────────────────────
    // Usage metrics — reads from live API data where available
    // ─────────────────────────────────────────────────────────────────────────
    const usageMetrics = [
        {
            label: 'Invoices',
            icon: 'receipt_long',
            color: 'bg-blue-500',
            used: usageData?.invoices?.used ?? 0,
            limit: usageData?.invoices?.limit ?? (isPro ? -1 : 50),
            unlimited: usageData?.invoices?.unlimited ?? isPro,
            percent: usageData?.invoices?.percentUsed ?? 0,
        },
        {
            label: 'Customers',
            icon: 'person',
            color: 'bg-emerald-500',
            used: usageData?.customers?.used ?? 0,
            limit: usageData?.customers?.limit ?? (isPro ? -1 : 100),
            unlimited: usageData?.customers?.unlimited ?? isPro,
            percent: usageData?.customers?.percentUsed ?? 0,
        },
        {
            label: 'Suppliers',
            icon: 'local_shipping',
            color: 'bg-amber-500',
            used: usageData?.suppliers?.used ?? 0,
            limit: usageData?.suppliers?.limit ?? (isPro ? -1 : 100),
            unlimited: usageData?.suppliers?.unlimited ?? isPro,
            percent: usageData?.suppliers?.percentUsed ?? 0,
        },
    ];

    const billingHistory = [
        {
            id: 'INV-BILL-001',
            date: 'Account Activation',
            desc: `${userPlan?.name ?? 'Free'} Plan`,
            amount: '₹0.00',
            status: 'paid',
        },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10 text-left">

            {/* Breadcrumb */}
            <div className="space-y-2">
                <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <span>Account</span>
                    <span className="material-symbols-outlined text-xs">chevron_right</span>
                    <span className="text-slate-900 dark:text-white">Billing & Plan</span>
                </nav>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    Billing & Subscription
                </h1>
            </div>

            {/* ── Upgrade Banner (shown when redirected from a locked feature) ── */}
            {restrictedFeature && (
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 p-5 flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-primary text-xl font-black">lock</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-slate-900 dark:text-white">
                            {FEATURE_LABELS[restrictedFeature] ?? restrictedFeature} requires a Pro plan
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {restrictedMessage ?? `Upgrade to Pro to unlock this feature and many more.`}
                            {fromPath && (
                                <span className="ml-1 text-slate-400">
                                    (tried to access <code className="font-mono text-[10px]">{fromPath}</code>)
                                </span>
                            )}
                        </p>
                    </div>
                    <Button variant="primary" className="h-9 px-6 text-xs font-black shrink-0">
                        Upgrade Now
                    </Button>
                </div>
            )}

            {/* ── Hero: Current Plan + Live Usage ── */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 dark:bg-slate-950 p-10 text-white shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">

                    {/* Plan Info */}
                    <div className="space-y-6 max-w-2xl">
                        <div className="flex items-center gap-4">
                            <div className="size-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary backdrop-blur-md">
                                <span className="material-symbols-outlined text-3xl font-black">
                                    {isPro ? 'star' : 'workspace_premium'}
                                </span>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80 leading-none block">
                                    Your Current Plan
                                </span>
                                <h2 className="text-3xl font-black tracking-tight leading-none uppercase italic">
                                    {userPlan?.name ?? 'Free'} Plan
                                </h2>
                            </div>
                        </div>

                        <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-md">
                            {isPro
                                ? 'Your Pro Plan includes Inventory Management, Advanced Analytics, Data Export, and priority support — the full toolkit for your growing business.'
                                : 'You are on the Free plan. Upgrade to Pro to unlock Inventory, Export, Analytics, and unlimited records.'
                            }
                        </p>

                        <div className="flex flex-wrap gap-3 pt-2">
                            {!isPro && (
                                <Button
                                    variant="primary"
                                    className="h-11 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20"
                                >
                                    Upgrade to Pro
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                className="h-11 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-white"
                            >
                                {isPro ? 'Manage Subscription' : 'Compare Plans'}
                            </Button>
                        </div>
                    </div>

                    {/* Live Usage Widget */}
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl w-full md:w-80 space-y-5 shrink-0">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Record Usage
                            </h4>
                            {isPro && (
                                <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                                    Unlimited
                                </span>
                            )}
                        </div>
                        <div className="space-y-5">
                            {usageLoading ? (
                                <div className="space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="space-y-2 animate-pulse">
                                            <div className="h-3 w-24 bg-white/10 rounded" />
                                            <div className="h-1.5 w-full bg-white/10 rounded-full" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                usageMetrics.map((metric, idx) => {
                                    // Warn at 80%+ usage for Free users
                                    const isWarning = !metric.unlimited && metric.percent >= 80;
                                    const isCritical = !metric.unlimited && metric.percent >= 100;
                                    const barColor = isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : metric.color;

                                    return (
                                        <div key={idx} className="space-y-2">
                                            <div className="flex items-center justify-between text-[11px] font-black uppercase">
                                                <div className="flex items-center gap-2">
                                                    <span className="material-symbols-outlined text-[14px] text-slate-400">
                                                        {metric.icon}
                                                    </span>
                                                    <span className="text-slate-400">{metric.label}</span>
                                                </div>
                                                <span className={`${isCritical ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-white'}`}>
                                                    {metric.used}
                                                    {metric.unlimited ? ' / ∞' : ` / ${metric.limit}`}
                                                </span>
                                            </div>
                                            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${barColor} rounded-full transition-all duration-1000 ease-out`}
                                                    style={{
                                                        width: metric.unlimited ? '8%' : `${Math.min(metric.percent, 100)}%`
                                                    }}
                                                />
                                            </div>
                                            {isCritical && (
                                                <p className="text-[9px] font-black text-rose-400 uppercase tracking-wider">
                                                    Limit reached — upgrade to add more
                                                </p>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Background glow */}
                <div className="absolute -top-20 -right-20 size-80 bg-primary/10 blur-[100px] pointer-events-none rounded-full" />
                <div className="absolute -bottom-20 -left-20 size-80 bg-secondary/5 blur-[100px] pointer-events-none rounded-full" />
            </div>

            {/* ── Pricing Section ── */}
            <div className="space-y-8 pt-4">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-1">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                            Choose Your Plan
                        </h3>
                        <p className="text-sm text-slate-500 font-medium">
                            All prices in INR (₹). Cancel any time.
                        </p>
                    </div>

                    {/* Monthly / Annual toggle */}
                    <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 self-start md:self-auto">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-4 transition-colors ${!isAnnual ? 'text-primary' : 'text-slate-400'}`}>
                            Monthly
                        </span>
                        <Switch checked={isAnnual} onChange={setIsAnnual} />
                        <div className="flex items-center gap-2 pr-4">
                            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isAnnual ? 'text-primary' : 'text-slate-400'}`}>
                                Annually
                            </span>
                            <Badge variant="paid" className="text-[8px] px-2 py-0.5 whitespace-nowrap">Save 20%</Badge>
                        </div>
                    </div>
                </div>

                {/* Plan Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {pricingPlans.map((plan, idx) => {
                        const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
                        const isEnterprise = plan.level === -1;

                        return (
                            <Card
                                key={idx}
                                className={`p-8 flex flex-col gap-6 relative transition-all duration-300 group overflow-visible ${
                                    plan.highlight
                                        ? 'ring-2 ring-primary shadow-2xl shadow-primary/10 scale-[1.02] bg-white dark:bg-slate-900'
                                        : 'bg-slate-50/50 hover:bg-white hover:shadow-xl dark:bg-slate-900/50'
                                }`}
                            >
                                {/* Most Popular badge */}
                                {plan.highlight && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-[9px] font-black uppercase px-6 py-2 rounded-full tracking-[0.2em] shadow-lg whitespace-nowrap">
                                        Most Popular
                                    </div>
                                )}

                                {/* Current Plan indicator */}
                                {plan.isCurrent && (
                                    <div className="absolute top-4 right-4">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 px-3 py-1 rounded-full">
                                            Active
                                        </span>
                                    </div>
                                )}

                                {/* Plan name & tagline */}
                                <div className="space-y-2 pt-2">
                                    <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-primary transition-colors">
                                        {plan.name}
                                    </h4>
                                    <p className="text-[11px] font-medium text-slate-500 leading-relaxed">
                                        {plan.tagline}
                                    </p>
                                </div>

                                {/* Price */}
                                <div className="flex items-baseline gap-1">
                                    {isEnterprise ? (
                                        <span className="text-2xl font-black text-slate-900 dark:text-white">
                                            Custom
                                        </span>
                                    ) : (
                                        <>
                                            <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
                                                {plan.currency}{price?.toLocaleString('en-IN') ?? 0}
                                            </span>
                                            <span className="text-xs font-bold text-slate-400 uppercase">/mo</span>
                                        </>
                                    )}
                                </div>

                                {/* Feature list */}
                                <div className="space-y-3 flex-1">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-2">
                                        What's Included
                                    </div>
                                    <div className="space-y-3">
                                        {plan.features.map((feature, fidx) => (
                                            <div key={fidx} className="flex items-start gap-3">
                                                <div className="size-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                                    <span className="material-symbols-outlined text-emerald-500 text-[14px] font-black">check</span>
                                                </div>
                                                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-tight">
                                                    {feature}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* CTA Button */}
                                <Button
                                    variant={plan.isCurrent ? 'outline' : plan.highlight ? 'primary' : 'outline'}
                                    className={`w-full h-12 rounded-2xl font-black uppercase text-[11px] tracking-widest transition-transform active:scale-95 ${
                                        plan.isCurrent ? 'opacity-60 cursor-default' : ''
                                    }`}
                                    disabled={plan.isCurrent}
                                >
                                    {plan.isCurrent
                                        ? 'Current Plan'
                                        : isEnterprise
                                        ? 'Contact Sales'
                                        : `Get ${plan.name}`}
                                </Button>
                            </Card>
                        );
                    })}
                </div>
            </div>

            {/* ── Billing History ── */}
            <div className="space-y-6 pt-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest px-1">
                        Order History
                    </h3>
                    <Button
                        variant="outline"
                        className="h-8 px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest border-slate-200"
                    >
                        Export All
                    </Button>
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
                                <TR
                                    key={row.id}
                                    className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/30 transition-colors group"
                                >
                                    <TD className="px-8 py-5">
                                        <span className="text-xs font-bold text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                                            {row.date}
                                        </span>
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
                                        <Badge variant={row.status} className="h-6 px-3 rounded-lg text-[9px] font-black">
                                            {row.status}
                                        </Badge>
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
