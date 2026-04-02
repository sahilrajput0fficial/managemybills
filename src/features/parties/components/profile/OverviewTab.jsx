import React from 'react';
import { IndianRupee, TrendingUp, Calendar, ShieldCheck, User, Fingerprint, MapPin, Hash, Building2, Smartphone, Mail } from 'lucide-react';
import NumberFlow from '@number-flow/react';

const KPICard = ({ label, value, icon: Icon, trend, colorClass }) => (
  <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl transition-all hover:border-primary/20 group">
    <div className="flex items-start justify-between mb-2">
      <div className={`p-2 rounded-xl ${colorClass} bg-opacity-10 text-opacity-90`}>
        <Icon className="size-4" />
      </div>
      {trend && (
        <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
          {trend}
        </span>
      )}
    </div>
    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
    <div className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-1">
      <span className="text-sm text-slate-400 font-medium">₹</span>
      <NumberFlow value={value} />
    </div>
  </div>
);

const DetailItem = ({ label, value, icon: Icon }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
    <div className="size-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
      <Icon className="size-4" />
    </div>
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-200">{value || 'Not provided'}</p>
    </div>
  </div>
);

const OverviewTab = ({ party, summary }) => {
  if (!party) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Sales"
          value={summary?.totalSales || 0}
          icon={TrendingUp}
          colorClass="bg-blue-500 text-blue-500"
          trend="+12%"
        />
        <KPICard
          label="Collected"
          value={summary?.totalPaid || 0}
          icon={ShieldCheck}
          colorClass="bg-emerald-500 text-emerald-500"
        />
        <KPICard
          label="Outstanding"
          value={summary?.outstanding || 0}
          icon={IndianRupee}
          colorClass="bg-rose-500 text-rose-500"
        />
        <KPICard
          label="Invoices"
          value={summary?.invoiceCount || 0}
          icon={Calendar}
          colorClass="bg-amber-500 text-amber-500"
        />
      </div>

      {/* Identity Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Business Identity</h3>
          <div className="grid gap-4">
            <DetailItem label="Legal Name" value={party.name} icon={Building2} />
            <DetailItem label="GST Number" value={party.gstin} icon={Hash} />
            <DetailItem label="PAN Card" value={party.pan} icon={Fingerprint} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Contact & Location</h3>
          <div className="grid gap-4">
            <DetailItem label="Primary Phone" value={party.mobile} icon={Smartphone} />
            <DetailItem label="Email Address" value={party.email} icon={Mail} />
            <DetailItem label="Full Address" value={party.address} icon={MapPin} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;



