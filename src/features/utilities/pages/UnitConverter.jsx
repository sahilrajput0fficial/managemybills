import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';

const UnitConverter = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState('Weight');
  const [fromUnit, setFromUnit] = useState('kilogram');
  const [toUnit, setToUnit] = useState('gram');
  const [value, setValue] = useState('1');
  const [result, setResult] = useState(0);

  const units = {
    Weight: {
      kilogram: 1,
      gram: 1000,
      milligram: 1000000,
      pound: 2.20462,
      ounce: 35.274,
      quintal: 0.01,
      ton: 0.001
    },
    Volume: {
      liter: 1,
      milliliter: 1000,
      cubic_meter: 0.001,
      gallon: 0.264172,
      pint: 2.11338
    },
    Length: {
      meter: 1,
      kilometer: 0.001,
      centimeter: 100,
      millimeter: 1000,
      inch: 39.3701,
      foot: 3.28084,
      yard: 1.09361
    }
  };

  useEffect(() => {
    const val = parseFloat(value) || 0;
    const categoryUnits = units[category];
    const baseValue = val / categoryUnits[fromUnit];
    const convertedValue = baseValue * categoryUnits[toUnit];
    setResult(convertedValue);
  }, [value, fromUnit, toUnit, category]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    const firstTwoUnits = Object.keys(units[cat]);
    setFromUnit(firstTwoUnits[0]);
    setToUnit(firstTwoUnits[1]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <div className="flex items-start gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/')}
          className="mt-1 h-10 w-10 p-0 rounded-xl"
        >
          <span className="material-symbols-outlined font-bold">arrow_back</span>
        </Button>
        <div className="text-left space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Universal Unit Converter</h1>
          <p className="text-slate-500 dark:text-slate-400">Precision conversion for business measurements across global standards.</p>
        </div>
      </div>

      <div className="flex justify-center gap-2">
        {Object.keys(units).map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all border ${category === cat ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-105' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <Card className="p-8 border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900">
          <div className="space-y-6">
            <Input
              label="Enter Value"
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="text-xl font-black"
            />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="From"
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                options={Object.keys(units[category]).map(u => ({ label: u.charAt(0).toUpperCase() + u.slice(1).replace('_', ' '), value: u }))}
              />
              <Select
                label="To"
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                options={Object.keys(units[category]).map(u => ({ label: u.charAt(0).toUpperCase() + u.slice(1).replace('_', ' '), value: u }))}
              />
            </div>
          </div>
        </Card>

        <div className="flex flex-col items-center justify-center gap-6">
          <div className="size-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 animate-pulse">
            <span className="material-symbols-outlined text-3xl">trending_flat</span>
          </div>

          <div className="text-center space-y-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Converted Value</p>
            <h2 className="text-6xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter">
              {result < 0.0001 ? result.toExponential(4) : result.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </h2>
            <Badge variant="subtle" color="primary" className="text-xs px-4 py-1 rounded-full uppercase font-black">{toUnit.replace('_', ' ')}</Badge>
          </div>
        </div>
      </div>

      <Card className="p-6 bg-slate-900 border-none relative overflow-hidden group">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h4 className="text-white font-black italic tracking-tight">Conversion Formula</h4>
            <p className="text-slate-400 text-xs">
              1 {fromUnit.replace('_', ' ')} = {(units[category][toUnit] / units[category][fromUnit]).toLocaleString(undefined, { maximumFractionDigits: 6 })} {toUnit.replace('_', ' ')}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 transition-colors"><span className="material-symbols-outlined text-sm">swap_horiz</span></button>
            <button className="p-2 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 transition-colors"><span className="material-symbols-outlined text-sm">content_copy</span></button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/10 blur-[80px] rounded-full translate-x-1/2"></div>
      </Card>
    </div>
  );
};

export default UnitConverter;



