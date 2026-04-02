import React, { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';

const CashCounter = () => {
  const navigate = useNavigate();
  const denominations = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
  const [counts, setCounts] = useState(denominations.reduce((acc, d) => ({ ...acc, [d]: '' }), {}));
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const sum = denominations.reduce((acc, d) => {
      const count = parseInt(counts[d]) || 0;
      return acc + (d * count);
    }, 0);
    setTotal(sum);
  }, [counts]);

  const handleChange = (d, val) => {
    if (val < 0) return;
    setCounts(prev => ({ ...prev, [d]: val }));
  };

  const clearAll = () => {
    if (window.confirm('Clear all counts?')) {
      setCounts(denominations.reduce((acc, d) => ({ ...acc, [d]: '' }), {}));
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      {/* Header with Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="mt-1 h-10 w-10 p-0 rounded-xl"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </Button>
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Cash Counter</h1>
            <p className="text-slate-500 dark:text-slate-400">Effortlessly count daily cash takings and denominations.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={clearAll} className="font-black text-xs uppercase tracking-widest px-6 h-12 rounded-xl">Clear All</Button>
          <Button className="font-black text-xs uppercase tracking-widest px-6 h-12 shadow-lg shadow-primary/20 rounded-xl">Print Report</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 p-8 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative bg-white dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative z-10">
            {denominations.map((d) => (
              <div key={d} className="flex items-center gap-4 group p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
                <div className={`w-24 h-14 rounded-2xl flex flex-col items-center justify-center border-2 transition-all group-within:border-primary group-within:bg-primary/5 ${d >= 200 ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/30' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}>
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase leading-none mb-1">Denom.</span>
                  <span className={`text-lg font-black leading-none ${d >= 500 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>₹{d}</span>
                </div>
                <div className="flex-1 flex gap-2 items-center">
                  <span className="text-slate-300 dark:text-slate-600 font-black">×</span>
                  <input
                    type="number"
                    value={counts[d]}
                    onChange={(e) => handleChange(d, e.target.value)}
                    placeholder="0"
                    className="w-full h-12 bg-transparent border-b-2 border-slate-100 dark:border-slate-800 focus:border-primary dark:focus:border-primary text-xl font-black text-slate-900 dark:text-white placeholder:text-slate-200 dark:placeholder:text-slate-700 transition-all outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div className="w-28 text-right pr-2">
                  <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">Value</p>
                  <p className="text-sm font-black text-slate-900 dark:text-slate-200">₹{(d * (parseInt(counts[d]) || 0)).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="absolute top-0 right-0 size-80 bg-primary/5 dark:bg-primary/5 -translate-y-1/2 translate-x-1/2 rounded-full -z-10 blur-3xl"></div>
        </Card>

        <div className="space-y-6">
          <Card className="p-8 bg-slate-900 text-white border-none shadow-2xl sticky top-6 rounded-[32px] overflow-hidden group">
            <div className="relative z-10 space-y-8">
              <div>
                <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.4em] mb-4">Total Cash Amount</p>
                <h2 className="text-5xl font-black text-black tracking-tighter tabular-nums mb-3 drop-shadow-md">
                  {formatCurrency(total)}
                </h2>
                <div className="flex items-center gap-2">
                  <div className="size-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <p className="text-slate-400 text-xs font-bold italic">
                    {total === 0 ? 'Enter denominations to start' : 'Ready for reconciliation'}
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-8 border-t border-white/10">
                <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5 group-hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-sm text-slate-400">notes</span>
                    <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Total Notes</span>
                  </div>
                  <span className="text-xl font-black">{Object.values(counts).reduce((acc, c) => acc + (parseInt(c) || 0), 0)}</span>
                </div>

                <div className="flex justify-between items-center bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 group-hover:bg-emerald-500/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-sm text-emerald-400">account_balance_wallet</span>
                    <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest">High Value</span>
                  </div>
                  <span className="text-emerald-400 font-bold">₹{denominations.filter(d => d >= 200).reduce((acc, d) => acc + (d * (parseInt(counts[d]) || 0)), 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="pt-4">
                <Button className="w-full h-14 rounded-2xl bg-primary text-white hover:bg-primary-600 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-primary/20">
                  <span className="material-symbols-outlined font-bold text-lg">save</span>
                  Save Tally
                </Button>
              </div>
            </div>
            <div className="absolute -bottom-24 -right-24 size-64 bg-primary/20 blur-[100px] rounded-full"></div>
          </Card>

          <Card className="p-6 bg-slate-50 dark:bg-slate-800/20 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <div className="flex items-start gap-4">
              <div className="size-10 shrink-0 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                <span className="material-symbols-outlined text-xl">history</span>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Quick Tip</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-bold italic line-clamp-2">
                  Use the "Tab" key to quickly jump between denominations for faster entry.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CashCounter;



