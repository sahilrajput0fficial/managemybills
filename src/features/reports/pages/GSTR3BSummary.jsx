import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const GSTR3BSummary = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('Mar2026');

  const summaries = [
    { 
      title: '3.1 Outward Taxable Supplies', 
      taxable: '₹12,35,600', 
      igst: '₹1,45,200', 
      cgst: '₹38,604', 
      sgst: '₹38,604', 
      cess: '₹0' 
    },
    { 
      title: '4. Eligible ITC (Inward)', 
      taxable: '₹8,45,000', 
      igst: '₹1,05,000', 
      cgst: '₹22,100', 
      sgst: '₹22,100', 
      cess: '₹0' 
    },
    { 
      title: 'Net Tax Payable / (Credit)', 
      taxable: '-', 
      igst: '₹40,200', 
      cgst: '₹16,504', 
      sgst: '₹16,504', 
      cess: '₹0' 
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/accounts-tax')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">analytics</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Accounts & Tax</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>GSTR-3B Summary</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">GSTR-3B Summary</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Consolidated monthly tax summary for GSTR-3B filing.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting GSTR-3B Summary...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">verified</span>
            Finalize Return
          </Button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-400">calendar_month</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Return Period:</span>
        </div>
        <div className="w-48">
            <Select 
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                options={[
                    { label: 'January 2026', value: 'Jan2026' },
                    { label: 'February 2026', value: 'Feb2026' },
                    { label: 'March 2026', value: 'Mar2026' }
                ]}
            />
        </div>
      </div>

      {/* Summary Tables */}
      <div className="space-y-6">
        {summaries.map((table, idx) => (
          <Card key={idx} className="overflow-hidden border-slate-200 dark:border-slate-800">
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white">{table.title}</h3>
            </div>
            <Table>
              <THead>
                <TR>
                  <TH>Nature of Supplies</TH>
                  <TH className="text-right">Taxable Value</TH>
                  <TH className="text-right">IGST</TH>
                  <TH className="text-right">CGST</TH>
                  <TH className="text-right">SGST</TH>
                </TR>
              </THead>
              <TBody>
                <TR>
                  <TD className="text-slate-600 dark:text-slate-400">Total for this period</TD>
                  <TD className="text-right font-medium">{table.taxable}</TD>
                  <TD className="text-right font-bold text-emerald-600">{table.igst}</TD>
                  <TD className="text-right font-bold text-emerald-600">{table.cgst}</TD>
                  <TD className="text-right font-bold text-emerald-600">{table.sgst}</TD>
                </TR>
              </TBody>
            </Table>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 border-l-4 border-l-primary bg-primary/5 dark:bg-primary/10">
            <div className="flex gap-4">
                <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">payments</span>
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Cash Ledger Payment</h4>
                    <p className="text-xs text-slate-500 mt-1">Total cash payment required after ITC adjustment: <span className="font-bold text-primary">₹73,208</span></p>
                </div>
            </div>
          </Card>
          <Card className="p-5 border-l-4 border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10">
            <div className="flex gap-4">
                <div className="size-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
                    <span className="material-symbols-outlined">account_balance</span>
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">ITC Balance</h4>
                    <p className="text-xs text-slate-500 mt-1">Total Input Tax Credit available for this period: <span className="font-bold text-emerald-600">₹1,49,200</span></p>
                </div>
            </div>
          </Card>
      </div>

      <div className="p-4 bg-slate-900 text-white rounded-xl">
        <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-400">info</span>
            <div>
                <p className="text-sm font-bold">Important Disclaimer</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Note: GSTR-3B should be filed only after reconciling your sales and purchase data. Ensure all Credit Notes and ITC reversals are accounted for.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default GSTR3BSummary;



