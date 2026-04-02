import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const GSTR1Report = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const metrics = [
    { title: 'Total Invoices', value: '142', icon: 'description', color: 'emerald' },
    { title: 'Taxable Value', value: '₹12,45,600', icon: 'payments', color: 'primary' },
    { title: 'Total GST Liability', value: '₹2,24,208', icon: 'account_balance', color: 'rose' },
    { title: 'ITC Eligible', value: '₹1,58,400', icon: 'verified', color: 'blue' }
  ];

  const gstr1Data = [
    { section: 'B2B Invoices', count: 45, taxable: '₹8,40,000', igst: '₹1,20,000', cgst: '₹15,600', sgst: '₹15,600', total: '₹9,91,200' },
    { section: 'B2C (Large) Invoices', count: 12, taxable: '₹1,20,000', igst: '₹21,600', cgst: '₹0', sgst: '₹0', total: '₹1,41,600' },
    { section: 'B2C (Small) Invoices', count: 75, taxable: '₹2,55,600', igst: '₹0', cgst: '₹23,004', sgst: '₹23,004', total: '₹3,01,608' },
    { section: 'Exports', count: 5, taxable: '₹30,000', igst: '₹5,400', cgst: '₹0', sgst: '₹0', total: '₹35,400' },
    { section: 'Credit/Debit Notes', count: 5, taxable: '-₹10,000', igst: '-₹1,800', cgst: '₹0', sgst: '₹0', total: '-₹11,800' },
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
              <span>GSTR-1 Report</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">GSTR-1 Report</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed summary of outward supplies for GST return filing.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting GSTR-1 Data...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">upload_file</span>
            Ready for Filing
          </Button>
        </div>
      </div>

      {/* Period Filter */}
      <Card className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-dashed">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Filing Period</label>
            <Select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { label: 'Jan 2026', value: 'Jan2026' },
                { label: 'Feb 2026', value: 'Feb2026' },
                { label: 'Mar 2026', value: 'Mar2026' },
                { label: 'Custom Range', value: 'Custom' }
              ]}
            />
          </div>
          
          {dateRange === 'Custom' && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">From</label>
                <Input type="date" value={customRange.start} onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">To</label>
                <Input type="date" value={customRange.end} onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })} />
              </div>
            </>
          )}

          <div className="md:col-start-4 flex justify-end">
             <Button variant="outline" className="w-full md:w-auto">Update Report</Button>
          </div>
        </div>
      </Card>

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
                <span className="material-symbols-outlined">{m.icon}</span>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 size-24 bg-slate-100/50 dark:bg-slate-800/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
          </Card>
        ))}
      </div>

      {/* GSTR-1 Section Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
        <Table>
          <THead>
            <TR>
              <TH>Filing Section</TH>
              <TH className="text-center">Count</TH>
              <TH className="text-right">Taxable Value</TH>
              <TH className="text-right">IGST</TH>
              <TH className="text-right">CGST</TH>
              <TH className="text-right">SGST</TH>
              <TH className="text-right">Total Amount</TH>
            </TR>
          </THead>
          <TBody>
            {gstr1Data.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD className="font-semibold text-slate-900 dark:text-white">{row.section}</TD>
                <TD className="text-center">
                  <Badge variant="outline" color="primary">{row.count}</Badge>
                </TD>
                <TD className="text-right font-medium">{row.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.igst}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.cgst}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.sgst}</TD>
                <TD className="text-right font-bold text-emerald-600">{row.total}</TD>
              </TR>
            ))}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD>TOTAL LIABILITY (OUTWARD)</TD>
              <TD className="text-center">142</TD>
              <TD className="text-right">₹12,35,600</TD>
              <TD className="text-right">₹1,45,200</TD>
              <TD className="text-right">₹38,604</TD>
              <TD className="text-right">₹38,604</TD>
              <TD className="text-right text-lg text-emerald-600">₹14,58,008</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
        <span className="material-symbols-outlined text-emerald-500">verified_user</span>
        <p className="text-xs text-emerald-700 dark:text-emerald-400">
          This data is prepared as per GST compliance standards for GSTR-1 filing. It includes all B2B and B2C transactions for the selected period.
        </p>
      </div>
    </div>
  );
};

export default GSTR1Report;



