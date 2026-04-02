import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const PartyProfitability = () => {
  const navigate = useNavigate();

  const metrics = [
    { title: 'Top Profit Contributor', value: 'Reliance Retail', icon: 'stars', color: 'primary' },
    { title: 'Avg. Profit Margin', value: '24.5%', icon: 'trending_up', color: 'emerald' },
    { title: 'Lowest Margin Party', value: 'Discount Hub', icon: 'trending_down', color: 'rose' },
    { title: 'Relationship Value', value: '₹1.2 Cr', icon: 'handshake', color: 'blue' }
  ];

  const profitabilityData = [
    { name: 'Reliance Retail', revenue: '₹45,00,000', cost: '₹34,00,000', profit: '₹11,00,000', margin: '24.4%', ranking: 1 },
    { name: 'TechCorp Solutions', revenue: '₹12,45,000', cost: '₹9,80,000', profit: '₹2,65,000', margin: '21.3%', ranking: 2 },
    { name: 'Global Tech Dist.', revenue: '₹8,50,000', cost: '₹7,12,000', profit: '₹1,38,000', margin: '16.2%', ranking: 4 },
    { name: 'SmallScale Retailers', revenue: '₹4,12,000', cost: '₹3,00,000', profit: '₹1,12,000', margin: '27.1%', ranking: 3 },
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
              <span>Party Profitability</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Customer Relationship ROI</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed profitability analysis per party to identify your most valuable relationships.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Profitability...')} />
      </div>

       {/* Metrics */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <Card key={idx} className="p-5 border-l-4 overflow-hidden relative group" style={{ borderLeftColor: `var(--${m.color}-500)` }}>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{m.title}</p>
                <h3 className="text-xl font-black text-slate-900 dark:text-white line-clamp-1">{m.value}</h3>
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
            <h3 className="font-bold text-slate-900 dark:text-white">Margin Contribution Table</h3>
            <Badge variant="subtle" color="emerald">Period: Current FY</Badge>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Party Name</TH>
              <TH className="text-right">Total Revenue</TH>
              <TH className="text-right">Estimated COGS</TH>
              <TH className="text-right font-bold text-emerald-600">Net Profit</TH>
              <TH className="text-center font-bold">Margin %</TH>
              <TH className="text-center">ROI Ranking</TH>
            </TR>
          </THead>
          <TBody>
            {profitabilityData.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD className="font-bold text-slate-700 dark:text-slate-300">{row.name}</TD>
                <TD className="text-right font-medium">{row.revenue}</TD>
                <TD className="text-right text-slate-500">{row.cost}</TD>
                <TD className="text-right font-black text-emerald-600">{row.profit}</TD>
                <TD className="text-center">
                    <Badge variant="subtle" color={parseFloat(row.margin) > 25 ? 'emerald' : 'blue'}>
                        {row.margin}
                    </Badge>
                </TD>
                <TD className="text-center">
                    <div className="flex justify-center">
                        <span className={`size-6 rounded-full flex items-center justify-center text-[10px] font-black ${row.ranking === 1 ? 'bg-amber-400 text-amber-950' : row.ranking === 2 ? 'bg-slate-300 text-slate-700' : 'bg-orange-300 text-orange-900'}`}>
                            #{row.ranking}
                        </span>
                    </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
      
      <div className="p-4 bg-primary-900 text-white rounded-xl relative overflow-hidden group">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1">
                  <h4 className="text-lg font-black italic tracking-tighter mb-1">Pareto Insight (80/20 Rule)</h4>
                  <p className="text-xs text-slate-400 max-w-xl">
                      Analysis shows that **21%** of your parties contribute **84%** of your net profits. Reliance Retail and TechCorp remain your core pillars. Focus your loyalty programs on these key accounts.
                  </p>
              </div>
              <Button variant="primary" className="whitespace-nowrap flex-shrink-0">Deep Relationship Analysis</Button>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-primary/20 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/30 transition-all duration-1000"></div>
      </div>
    </div>
  );
};

export default PartyProfitability;



