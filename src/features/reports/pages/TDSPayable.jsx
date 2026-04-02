import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const TDSPayable = () => {
  const navigate = useNavigate();

  const metrics = [
    { title: 'TDS to be Paid', value: '₹12,450', icon: 'payments', color: 'rose' },
    { title: 'Challans Pending', value: '2', icon: 'pending', color: 'amber' },
    { title: 'Tax Deducted', value: '₹45,000', icon: 'account_balance', color: 'primary' },
    { title: 'Filing Deadline', value: '07 Apr 2026', icon: 'event', color: 'blue' }
  ];

  const tdsPayableData = [
    { vendor: 'Reliable Spares', pan: 'JKLMN1234P', section: '194C', bill: 'BILL-101', base: '₹2,50,000', rate: '2.0%', tds: '₹5,000', dueDate: '07 Apr 2026' },
    { vendor: 'Office Decor', pan: 'PQRST5678Q', section: '194J', bill: 'BILL-098', base: '₹50,000', rate: '10.0%', tds: '₹5,000', dueDate: '07 Apr 2026' },
    { vendor: 'BlueStar Logistics', pan: 'STUVW9012R', section: '194C', bill: 'BILL-085', base: '₹1,22,500', rate: '2.0%', tds: '₹2,450', dueDate: '07 Apr 2026' },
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
              <span>TDS Payable</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">TDS Liability & Payable</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Monitor and manage TDS liabilities for vendor payments to avoid interest and penalties.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <ExportOptions onExport={() => alert('Exporting TDS Payable...')} />
            <Button variant="primary">Generate ITNS 281</Button>
        </div>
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
            <h3 className="font-bold text-slate-900 dark:text-white italic text-rose-600">Liability Register</h3>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Vendor & PAN</TH>
              <TH>Section</TH>
              <TH>Bill No.</TH>
              <TH className="text-right">Taxable Amount</TH>
              <TH className="text-center">Rate</TH>
              <TH className="text-right font-bold text-rose-600">TDS Payable</TH>
              <TH>Due Date</TH>
            </TR>
          </THead>
          <TBody>
            {tdsPayableData.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                    <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-white">{row.vendor}</span>
                        <span className="text-[10px] text-slate-400 font-mono font-bold tracking-tight">{row.pan}</span>
                    </div>
                </TD>
                <TD className="text-xs text-slate-500 font-black">{row.section}</TD>
                <TD className="text-xs font-mono">{row.bill}</TD>
                <TD className="text-right text-slate-600 font-medium">{row.base}</TD>
                <TD className="text-center text-xs font-bold">{row.rate}</TD>
                <TD className="text-right font-black text-rose-600">{row.tds}</TD>
                <TD>
                    <Badge variant="outline" color="amber">
                        {row.dueDate}
                    </Badge>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <div className="p-4 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-rose-500">warning</span>
          <p className="text-xs text-rose-700 dark:text-rose-400 font-bold">
            Alert: 2 TDS payments are due in the next 48 hours. Generate ITNS 281 challan to avoid late interests.
          </p>
        </div>
        <Button variant="outline" size="sm" className="text-rose-600 border-rose-200 hover:bg-rose-50">View Penalties</Button>
      </div>
    </div>
  );
};

export default TDSPayable;



