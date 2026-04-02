import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const PurchaseReturnReport = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = [
    { title: 'Total Returns', value: '₹14,250', icon: 'assignment_return', color: 'rose' },
    { title: 'Debit Notes', value: '9', icon: 'description', color: 'orange' },
    { title: 'GST Adjusted', value: '₹2,565', icon: 'account_balance_wallet', color: 'emerald' },
    { title: 'Return Ratio', value: '4.5%', icon: 'show_chart', color: 'amber' }
  ];

  const returnData = [
    { date: '14 Mar 2026', dnNo: 'DN-2026-001', vendor: 'Reliable Components', billNo: 'BILL-452', taxable: '₹3,500', gst: '₹630', total: '₹4,130', reason: 'Defective Batch' },
    { date: '11 Mar 2026', dnNo: 'DN-2026-002', vendor: 'Zenith Tech Spares', billNo: 'BILL-410', taxable: '₹5,200', gst: '₹936', total: '₹6,136', reason: 'Pricing Error' },
    { date: '08 Mar 2026', dnNo: 'DN-2026-003', vendor: 'Hindustan Electrics', billNo: 'BILL-385', taxable: '₹1,400', gst: '₹252', total: '₹1,652', reason: 'Short Delivery' },
    { date: '04 Mar 2026', dnNo: 'DN-2026-004', vendor: 'National Parts Co.', billNo: 'BILL-320', taxable: '₹2,800', gst: '₹504', total: '₹3,304', reason: 'Wrong Specs' },
    { date: '01 Mar 2026', dnNo: 'DN-2026-005', vendor: 'Global Systems', billNo: 'BILL-298', taxable: '₹1,350', gst: '₹243', total: '₹1,593', reason: 'Damaged in Transit' },
  ];

  const filteredData = returnData.filter(item => 
    item.vendor.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.dnNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.billNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/purchase')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">analytics</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Purchase</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Purchase Return Report</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Return Report</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage debit notes and track goods returned to suppliers.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Purchase Return Report...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">refresh</span>
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-dashed">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Search</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-sm">search</span>
              <Input 
                placeholder="DN#, Bill# or Vendor..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Period</label>
            <Select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { label: 'Today', value: 'Today' },
                { label: 'Yesterday', value: 'Yesterday' },
                { label: 'This Week', value: 'This Week' },
                { label: 'This Month', value: 'This Month' },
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

          <div className="flex justify-end">
             <Button variant="outline" className="w-full md:w-auto">Apply Filters</Button>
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

      {/* Data Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
        <Table>
          <THead>
            <TR>
              <TH>DN Details</TH>
              <TH>Vendor & Bill Ref.</TH>
              <TH className="text-right">Taxable Value</TH>
              <TH className="text-right">GST Adjusted</TH>
              <TH className="text-right">Total Debit</TH>
              <TH>Reason</TH>
            </TR>
          </THead>
          <TBody>
            {filteredData.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 dark:text-white">{row.dnNo}</span>
                    <span className="text-[10px] text-slate-500 font-medium">{row.date}</span>
                  </div>
                </TD>
                <TD>
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{row.vendor}</span>
                    <span className="text-[10px] text-slate-400">Bill: {row.billNo}</span>
                  </div>
                </TD>
                <TD className="text-right font-medium">{row.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.gst}</TD>
                <TD className="text-right font-bold text-rose-500">{row.total}</TD>
                <TD>
                  <Badge variant="outline" color="slate">{row.reason}</Badge>
                </TD>
              </TR>
            ))}
            {filteredData.length === 0 && (
              <TR>
                <TD colSpan={6} className="text-center py-12 text-slate-500 italic">No purchase return records found.</TD>
              </TR>
            )}
            {/* Summary Row */}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD colSpan={2}>TOTAL RETURNS</TD>
              <TD className="text-right">₹14,250</TD>
              <TD className="text-right">₹2,565</TD>
              <TD className="text-right text-lg text-rose-600">₹16,815</TD>
              <TD></TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-xl">
        <span className="material-symbols-outlined text-rose-500">assignment_return</span>
        <p className="text-xs text-rose-700 dark:text-rose-400">
          Debit Notes recorded here reflect goods Sent back to suppliers or pricing adjustments. This data is critical for accurate Input Tax Credit (ITC) reconciliation.
        </p>
      </div>
    </div>
  );
};

export default PurchaseReturnReport;



