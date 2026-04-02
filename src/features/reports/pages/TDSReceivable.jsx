import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const TDSReceivable = () => {
  const navigate = useNavigate();

  const metrics = [
    { title: 'Total TDS Claimable', value: '₹45,800', icon: 'account_balance_wallet', color: 'primary' },
    { title: 'Pending Certificates', value: '5', icon: 'pending_actions', color: 'amber' },
    { title: 'Last Filing Qtr', value: 'Q3 2025-26', icon: 'history', color: 'slate' },
    { title: 'Verified TDS', value: '₹32,500', icon: 'verified', color: 'emerald' }
  ];

  const tdsData = [
    { customer: 'Reliance Retail', pan: 'ABCDE1234F', section: '194Q', invoice: 'INV-452', base: '₹10,00,000', rate: '0.1%', tds: '₹1,000', status: 'Verified' },
    { customer: 'TechCorp Solutions', pan: 'FGHIJ5678K', section: '194C', invoice: 'INV-430', base: '₹2,50,000', rate: '2.0%', tds: '₹5,000', status: 'Pending' },
    { customer: 'BlueStar Logistics', pan: 'LMNOP9012M', section: '194J', invoice: 'INV-415', base: '₹1,50,000', rate: '10.0%', tds: '₹15,000', status: 'Verified' },
    { customer: 'Global Stores', pan: 'QRSTU3456N', section: '194C', invoice: 'INV-401', base: '₹12,40,000', rate: '2.0%', tds: '₹24,800', status: 'Pending' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/tds')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">receipt_long</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>TDS Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>TDS Receivable</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">TDS Receivable Log</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track tax deducted by your customers to ensure accurate credit in Form 26AS.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting TDS Receivable...')} />
      </div>

       {/* Metrics */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <Card key={idx} className="p-5 border-l-4 overflow-hidden relative group" style={{ borderLeftColor: `var(--${m.color}-500)` }}>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{m.title}</p>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">{m.value}</h3>
              </div>
              <div className={`size-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500`}>
                <span className="material-symbols-outlined text-xl">{m.icon}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white italic">Receivable Ledger</h3>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Customer & PAN</TH>
              <TH>Section</TH>
              <TH>Invoice Ref</TH>
              <TH className="text-right">Base Amount</TH>
              <TH className="text-center">Rate</TH>
              <TH className="text-right font-bold text-primary">TDS Amount</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <TBody>
            {tdsData.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                    <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-white">{row.customer}</span>
                        <span className="text-[10px] text-primary-500 font-mono font-bold tracking-tight">{row.pan}</span>
                    </div>
                </TD>
                <TD className="text-xs text-slate-500 font-black">{row.section}</TD>
                <TD className="text-xs font-mono">{row.invoice}</TD>
                <TD className="text-right text-slate-600 font-medium">{row.base}</TD>
                <TD className="text-center text-xs font-bold">{row.rate}</TD>
                <TD className="text-right font-black text-primary">{row.tds}</TD>
                <TD>
                    <Badge variant="subtle" color={row.status === 'Verified' ? 'emerald' : 'amber'}>
                        {row.status}
                    </Badge>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800 flex items-center gap-3">
        <span className="material-symbols-outlined text-primary-400">info</span>
        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
            Compliance Note: Please match these records with your Traces Form 26AS / AIS monthly to avoid loss of tax credit.
        </p>
      </div>
    </div>
  );
};

export default TDSReceivable;



