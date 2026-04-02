import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const DayBook = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState('2026-03-15');

  const transactions = [
    { time: '10:15 AM', type: 'Sales', party: 'TechCorp Solutions', ref: 'INV-452', debit: '-', credit: '₹45,200', mode: 'Bank' },
    { time: '11:30 AM', type: 'Expense', party: 'Stationery Mart', ref: 'EXP-12', debit: '₹1,200', credit: '-', mode: 'Cash' },
    { time: '12:45 PM', type: 'Purchase', party: 'Reliable Spares', ref: 'BILL-89', debit: '₹22,000', credit: '-', mode: 'Bank' },
    { time: '02:00 PM', type: 'Income', party: 'Interest Credit', ref: 'TXN-901', debit: '-', credit: '₹450', mode: 'Bank' },
    { time: '03:15 PM', type: 'Sales', party: 'Acme Industries', ref: 'INV-453', debit: '-', credit: '₹12,800', mode: 'Cash' },
    { time: '04:30 PM', type: 'Payment', party: 'Salary - Staff', ref: 'TXN-902', debit: '₹85,000', credit: '-', mode: 'Online' },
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
              <span>Day Book</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Day Book</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Chronological log of all transactions on a selected day.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Day Book...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">history_edu</span>
            Audit Daily
          </Button>
        </div>
      </div>

      {/* Date Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-400">calendar_today</span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Selected Date:</span>
            </div>
            <div className="w-48">
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
            </div>
        </div>
        <div className="flex gap-2">
            <Badge variant="subtle" color="primary">Sales: ₹58,000</Badge>
            <Badge variant="subtle" color="rose">Purch/Exp: ₹1,08,200</Badge>
        </div>
      </div>

      {/* Day Book Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-xl">
        <Table>
          <THead className="bg-slate-50 dark:bg-slate-800">
            <TR>
              <TH>Time</TH>
              <TH>Voucher Type</TH>
              <TH>Particulars (Party)</TH>
              <TH>Ref No.</TH>
              <TH>Mode</TH>
              <TH className="text-right">Debit (Out)</TH>
              <TH className="text-right">Credit (In)</TH>
            </TR>
          </THead>
          <TBody>
            {transactions.map((tx, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD className="text-xs font-mono text-slate-400">{tx.time}</TD>
                <TD>
                  <Badge 
                    variant="solid" 
                    color={tx.type === 'Sales' ? 'emerald' : tx.type === 'Purchase' ? 'orange' : tx.type === 'Expense' ? 'rose' : 'primary'}
                    className="text-[10px]"
                  >
                    {tx.type}
                  </Badge>
                </TD>
                <TD className="font-semibold text-slate-700 dark:text-slate-300">{tx.party}</TD>
                <TD className="text-xs text-slate-500 font-mono">{tx.ref}</TD>
                <TD className="text-sm text-slate-500">{tx.mode}</TD>
                <TD className="text-right text-rose-500 font-medium">{tx.debit}</TD>
                <TD className="text-right text-emerald-600 font-medium">{tx.credit}</TD>
              </TR>
            ))}
            {/* Closing Balance Row */}
            <TR className="bg-slate-900 text-white font-bold">
              <TD colSpan={5} className="text-right">DAY CLOSING SUMMARY</TD>
              <TD className="text-right">₹1,08,200</TD>
              <TD className="text-right">₹58,450</TD>
            </TR>
            <TR className="bg-emerald-600 text-white font-black italic">
                <TD colSpan={5} className="text-right">NET IMPACT ON LIQUIDITY</TD>
                <TD colSpan={2} className="text-right">-₹49,750 (Net Outflow)</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 rounded-xl">
        <span className="material-symbols-outlined text-primary">analytics</span>
        <p className="text-xs text-primary-700 dark:text-primary-400">
          The Day Book provides a sequential view of all accounting entries. It's the primary tool for daily closing and spot-auditing individual transactions.
        </p>
      </div>
    </div>
  );
};

export default DayBook;



