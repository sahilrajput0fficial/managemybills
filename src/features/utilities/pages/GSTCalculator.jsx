import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';


const GSTCalculator = () => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('1000');
  const [gstRate, setGstRate] = useState('18');
  const [calcType, setCalcType] = useState('Exclusive'); // Exclusive or Inclusive

  const [results, setResults] = useState({
    base: 0,
    gstAmount: 0,
    cgst: 0,
    sgst: 0,
    total: 0
  });

  useEffect(() => {
    const amt = parseFloat(amount) || 0;
    const rate = parseFloat(gstRate) || 0;

    let base, gstAmount, total;

    if (calcType === 'Exclusive') {
      base = amt;
      gstAmount = (amt * rate) / 100;
      total = amt + gstAmount;
    } else {
      total = amt;
      base = (amt * 100) / (100 + rate);
      gstAmount = total - base;
    }

    setResults({
      base: base,
      gstAmount: gstAmount,
      cgst: gstAmount / 2,
      sgst: gstAmount / 2,
      total: total
    });
  }, [amount, gstRate, calcType]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <div className="flex items-start gap-4 mb-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/')}
          className="mt-1 h-10 w-10 p-0 rounded-xl"
        >
          <span className="material-symbols-outlined font-bold">arrow_back</span>
        </Button>
        <div className="text-left space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Professional GST Calculator</h1>
          <p className="text-slate-500 dark:text-slate-400">Quickly calculate Inclusive and Exclusive GST for your business.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Card */}
        <Card className="p-8 border-slate-200 dark:border-slate-800 shadow-xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
          <div className="space-y-6">
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setCalcType('Exclusive')}
                className={`flex-1 py-3 px-4 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${calcType === 'Exclusive' ? 'bg-white dark:bg-slate-900 text-primary shadow-sm shadow-primary/10' : 'text-slate-500 hover:text-slate-700'}`}
              >
                GST Exclusive
              </button>
              <button
                onClick={() => setCalcType('Inclusive')}
                className={`flex-1 py-3 px-4 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${calcType === 'Inclusive' ? 'bg-white dark:bg-slate-900 text-primary shadow-sm shadow-primary/10' : 'text-slate-500 hover:text-slate-700'}`}
              >
                GST Inclusive
              </button>
            </div>

            <Input
              label="Transaction Amount (₹)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              placeholder="Enter amount"
              className="text-lg font-bold"
            />

            <div>
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 block">Select GST Rate</label>
              <div className="grid grid-cols-4 gap-3">
                {['5', '12', '18', '28'].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setGstRate(rate)}
                    className={`py-3 rounded-xl border-2 transition-all font-bold text-sm ${gstRate === rate ? 'border-primary bg-primary/5 text-primary shadow-sm shadow-primary/10' : 'border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-500'}`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Custom GST Rate (%)"
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
              type="number"
              placeholder="e.g. 18"
            />
          </div>
        </Card>

        {/* Breakdown Card */}
        <Card className="p-8 !border-none !bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 h-full flex flex-col">
            <h3 className="text-indigo-100/80 text-xs font-black uppercase tracking-widest mb-8 flex items-center gap-2">
              Calculation Breakdown
              <Badge variant="subtle" color="primary" className="text-[8px] bg-white/20 text-white border-none">FY 25-26</Badge>
            </h3>

            <div className="space-y-6 flex-1">
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-indigo-100/70 font-medium">Net Amount (Base)</span>
                <span className="text-xl font-bold text-white uppercase tabular-nums">{formatCurrency(results.base)}</span>
              </div>

              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-indigo-100/70 font-medium">CGST ({parseFloat(gstRate) / 2}%)</span>
                <span className="text-white font-bold tabular-nums">+{formatCurrency(results.cgst)}</span>
              </div>

              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-indigo-100/70 font-medium">SGST ({parseFloat(gstRate) / 2}%)</span>
                <span className="text-white font-bold tabular-nums">+{formatCurrency(results.sgst)}</span>
              </div>

              <div className="flex justify-between items-center pt-4">
                <span className="text-indigo-100/70 font-medium">Total Tax Amount</span>
                <span className="text-lg font-black text-white tabular-nums">{formatCurrency(results.gstAmount)}</span>
              </div>
            </div>

            <div className="mt-12 p-6 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
              <p className="text-indigo-100/60 text-[10px] uppercase font-black tracking-widest mb-1">Final Payable / Receivable</p>
              <h2 className="text-4xl font-black text-white tabular-nums">{formatCurrency(results.total)}</h2>
            </div>

            <div className="mt-6 flex gap-3">
              <Button className="flex-1 bg-white text-indigo-600 hover:bg-white/90 font-black">Copy Result</Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">Share</Button>
            </div>
          </div>

          <div className="absolute right-0 bottom-0 size-64 bg-white/10 blur-[100px] rounded-full translate-x-1/2 translate-y-1/2"></div>
        </Card>
      </div>

      <div className="p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-4 shadow-sm">
        <span className="material-symbols-outlined text-amber-600 shrink-0 mt-0.5">info</span>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">Legal Compliance Note</h4>
          <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
            GST rates are subject to government amendments. Ensure you use the correct HSN/SAC specific rate for your goods or services. These calculations are provided for estimates and should be verified against actual invoices.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GSTCalculator;



