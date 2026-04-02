import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const PartyStatement = () => {
  const navigate = useNavigate();
  const [selectedParty, setSelectedParty] = useState('P-101');

  const partyInfo = {
    name: 'TechCorp Solutions Pvt Ltd',
    id: 'P-101',
    type: 'Customer',
    gstin: '27AAACT1234A1Z1',
    opening: '₹45,000.00 Dr',
    closing: '₹1,12,450.00 Dr'
  };

  const transactions = [
    { date: '15 Mar 2026', type: 'Invoice', ref: 'INV-452', debit: '₹85,450', credit: '—', balance: '₹1,30,450' },
    { date: '10 Mar 2026', type: 'Payment', ref: 'PAY-88', debit: '—', credit: '₹40,000', balance: '₹45,000' },
    { date: '05 Mar 2026', type: 'Sales Return', ref: 'CN-12', debit: '—', credit: '₹5,000', balance: '₹85,000' },
    { date: '01 Mar 2026', type: 'Opening', ref: 'OPN-2026', debit: '₹90,000', credit: '—', balance: '₹90,000' },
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
              <span>Party Statement</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Party Statement / Ledger</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed chronological record of all transactions for a business partner.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Ledger...')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Party Selector & Info */}
        <Card className="lg:col-span-1 p-6 h-fit bg-slate-900 text-white border-none">
            <div className="space-y-6">
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Select Party</label>
                    <Select 
                        className="bg-slate-800 border-slate-700 text-white"
                        value={selectedParty}
                        onChange={(e) => setSelectedParty(e.target.value)}
                        options={[
                            { label: 'TechCorp Solutions', value: 'P-101' },
                            { label: 'Reliance Retail', value: 'P-102' },
                            { label: 'BlueStar Logistics', value: 'P-103' }
                        ]}
                    />
                </div>
                
                <div className="space-y-4 pt-6 border-t border-slate-800">
                    <div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">GSTIN</p>
                        <p className="text-sm font-mono text-primary-400">{partyInfo.gstin}</p>
                    </div>
                    <div className="flex justify-between">
                        <div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Opening Balance</p>
                            <p className="text-xs font-bold text-slate-300">{partyInfo.opening}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Closing Balance</p>
                            <p className="text-xs font-bold text-emerald-400">{partyInfo.closing}</p>
                        </div>
                    </div>
                </div>
            </div>
        </Card>

        {/* Ledger Table */}
        <Card className="lg:col-span-3 overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-900 dark:text-white">Transaction Logs</h3>
                    <Badge variant="subtle" color="primary">FY 2025-26</Badge>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <Input placeholder="Search ref..." size="sm" className="max-w-[150px]" />
                    <Button variant="outline" size="sm"><span className="material-symbols-outlined text-sm mr-2">calendar_today</span>Mar 2026</Button>
                </div>
            </div>
            <Table>
                <THead>
                    <TR>
                        <TH>Date</TH>
                        <TH>Type</TH>
                        <TH>Ref No.</TH>
                        <TH className="text-right">Debit (Inward)</TH>
                        <TH className="text-right">Credit (Outward)</TH>
                        <TH className="text-right font-bold">Balance</TH>
                    </TR>
                </THead>
                <TBody>
                    {transactions.map((t, idx) => (
                        <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                            <TD className="text-xs text-slate-500 font-medium">{t.date}</TD>
                            <TD>
                                <Badge variant="outline" color={t.type === 'Invoice' ? 'primary' : t.type === 'Payment' ? 'emerald' : 'rose'}>
                                    {t.type}
                                </Badge>
                            </TD>
                            <TD className="font-mono text-[10px] font-black">{t.ref}</TD>
                            <TD className="text-right text-rose-600 font-medium">{t.debit}</TD>
                            <TD className="text-right text-emerald-600 font-medium">{t.credit}</TD>
                            <TD className="text-right font-black text-slate-900 dark:text-white">{t.balance}</TD>
                        </TR>
                    ))}
                    <TR className="bg-slate-900 text-white font-bold">
                        <TD colSpan={3} className="text-right text-[10px] uppercase tracking-widest py-4">Consolidated Balances</TD>
                        <TD className="text-right py-4">₹1,75,450</TD>
                        <TD className="text-right py-4">₹63,000</TD>
                        <TD className="text-right text-primary-400 py-4">₹1,12,450 Cr</TD>
                    </TR>
                </TBody>
            </Table>
        </Card>
      </div>

      <div className="p-4 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">verified_user</span>
          <p className="text-xs text-primary-700 dark:text-primary-400 font-medium">
            This statement is auto-generated and serves as a valid balance confirmation for audit purposes.
          </p>
        </div>
        <Button variant="ghost" size="sm" className="text-primary-600 font-bold underline">Send via WhatsApp</Button>
      </div>
    </div>
  );
};

export default PartyStatement;



