import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const PartyOutstanding = () => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('Receivables');

  const metrics = [
    { title: 'Gross Outstanding', value: '₹18,45,000', icon: 'account_balance', color: 'primary' },
    { title: 'Overdue (>30 Days)', value: '₹4,12,000', icon: 'alarm_on', color: 'rose' },
    { title: 'Avg. Collection (Days)', value: '18 Days', icon: 'speed', color: 'emerald' },
    { title: 'Active Parties', value: '156', icon: 'group', color: 'blue' }
  ];

  const outstandingData = [
    { name: 'TechCorp Solutions', type: 'Customer', amount: '₹1,12,450', d0_30: '₹12,450', d31_60: '₹1,00,000', d60plus: '—', status: 'Partially Paid' },
    { name: 'BlueStar Logistics', type: 'Vendor', amount: '₹45,000', d0_30: '₹45,000', d31_60: '—', d60plus: '—', status: 'Unpaid' },
    { name: 'Reliance Retail', type: 'Customer', amount: '₹8,50,000', d0_30: '₹8,50,000', d31_60: '—', d60plus: '—', status: 'Overdue' },
    { name: 'Global Tech Dist.', type: 'Vendor', amount: '₹12,00,000', d0_30: '—', d31_60: '—', d60plus: '₹12,00,000', status: 'Critical' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/party')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">groups</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Party Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Party Wise Outstanding</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Outstandings & Aging</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time analysis of collectibles and payments due by aging tier.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <ExportOptions onExport={() => alert('Exporting Aging...')} />
            <Button variant="primary" size="sm">Send Bulk Reminders</Button>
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
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-4">
                <h3 className="font-bold text-slate-900 dark:text-white">Aging Matrix</h3>
                <div className="flex bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
                    <button 
                        onClick={() => setFilterType('Receivables')}
                        className={`text-[10px] font-black px-3 py-1 rounded-md transition-all uppercase tracking-widest ${filterType === 'Receivables' ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        Receivables
                    </button>
                    <button 
                        onClick={() => setFilterType('Payables')}
                        className={`text-[10px] font-black px-3 py-1 rounded-md transition-all uppercase tracking-widest ${filterType === 'Payables' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        Payables
                    </button>
                </div>
            </div>
            <Badge variant="outline" color="rose">Net Exposure: ₹6,45,000</Badge>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Party Name</TH>
              <TH className="text-center font-bold text-emerald-600">0-30 Days</TH>
              <TH className="text-center font-bold text-blue-600">31-60 Days</TH>
              <TH className="text-center font-bold text-rose-600">60+ Days</TH>
              <TH className="text-right font-bold">Total Due</TH>
              <TH>Action</TH>
            </TR>
          </THead>
          <TBody>
            {outstandingData.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors border-l-2" style={{ borderLeftColor: row.type === 'Customer' ? 'var(--primary-500)' : 'var(--rose-500)' }}>
                <TD>
                    <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-white">{row.name}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">{row.type}</span>
                    </div>
                </TD>
                <TD className="text-center text-xs font-medium">{row.d0_30}</TD>
                <TD className="text-center text-xs font-medium">{row.d31_60}</TD>
                <TD className="text-center text-xs font-black text-rose-600">{row.d60plus}</TD>
                <TD className="text-right font-black text-slate-900 dark:text-white">
                    {row.amount}
                </TD>
                <TD>
                    <Button variant="ghost" size="sm" className="h-8 px-2"><span className="material-symbols-outlined text-sm">notifications</span></Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-4 bg-primary-900 text-white space-y-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-primary-400">Receivables Health</h4>
            <div className="flex items-end gap-3">
                <p className="text-3xl font-black">74%</p>
                <p className="text-[10px] pb-1 text-slate-400">Collection efficiency vs last month. (UP 12%)</p>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[74%]"></div>
            </div>
        </Card>
        <Card className="p-4 bg-slate-50 dark:bg-slate-900 border-dashed flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-rose-100 dark:bg-rose-900/20 flex items-center justify-center text-rose-600 font-black">!</div>
                <div>
                    <h5 className="text-xs font-bold uppercase tracking-tight">Critical Overdue</h5>
                    <p className="text-[10px] text-slate-500 font-medium">4 parties have due dates exceeding 120 days.</p>
                </div>
            </div>
            <Button variant="outline" size="sm" className="text-[10px] uppercase font-black">Escalation List</Button>
        </Card>
      </div>
    </div>
  );
};

export default PartyOutstanding;



