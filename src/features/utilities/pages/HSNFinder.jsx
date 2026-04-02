import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';

const HSNFinder = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const hsnDatabase = [
    { code: '8471', desc: 'Laptops, desktops, monitors, and processing units', rate: '18%', type: 'HSN' },
    { code: '8517', desc: 'Smartphones, feature phones, and telecom equipment', rate: '18%', type: 'HSN' },
    { code: '9983', desc: 'IT consulting, software development, and technical support', rate: '18%', type: 'SAC' },
    { code: '9987', desc: 'Repair and maintenance services for machinery', rate: '12%', type: 'SAC' },
    { code: '3004', desc: 'Medicines and pharmaceutical products (retail)', rate: '12%', type: 'HSN' },
    { code: '1006', desc: 'Rice, wheat, and essential food grains', rate: '0%', type: 'HSN' },
    { code: '2106', desc: 'Ready-to-eat food preparations and snacks', rate: '12%', type: 'HSN' },
    { code: '6109', desc: 'Clothing: T-shirts, vests, and knitted garments', rate: '5%', type: 'HSN' },
    { code: '4820', desc: 'Registers, account books, notebooks, and stationery', rate: '12%', type: 'HSN' },
    { code: '9403', desc: 'Office furniture: Chairs, tables, and cabinets', rate: '18%', type: 'HSN' },
    { code: '3924', desc: 'Plastic household articles and kitchenware', rate: '18%', type: 'HSN' },
    { code: '6403', desc: 'Footwear with outer soles of rubber or plastic', rate: '12%', type: 'HSN' },
    { code: '9965', desc: 'Transport services of goods by road', rate: '5%', type: 'SAC' },
    { code: '9963', desc: 'Hotel and restaurant services (Accommodation)', rate: '12%', type: 'SAC' },
    { code: '3304', desc: 'Cosmetic or beauty preparations and skincare', rate: '28%', type: 'HSN' },
    { code: '8703', desc: 'Motor vehicles for transport of persons (Cars)', rate: '28%', type: 'HSN' },
  ];

  const filteredResults = hsnDatabase.filter(item =>
    item.code.includes(searchTerm) ||
    item.desc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="h-10 w-10 p-0 rounded-xl"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </Button>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">HSN/SAC Directory</h2>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-slate-900 p-10 rounded-[32px] text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <Badge className="bg-primary/20 text-primary-400 border-none px-3 py-1 text-[10px] font-black tracking-widest uppercase">Compliance Tool</Badge>
          <h1 className="text-4xl font-black tracking-tighter italic">HSN/SAC Finder <span className="text-primary-500">2026</span></h1>
          <p className="text-slate-400 text-sm max-w-md">Instantly find GST rates and codes for millions of products and services globally.</p>
        </div>

        <div className="relative z-10 w-full md:w-[400px]">
          <div className="relative group">
            <Input
              placeholder="Search by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 h-14 pl-12 focus:bg-white/20 transition-all rounded-2xl"
            />
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">search</span>
          </div>
        </div>

        <div className="absolute top-0 right-0 size-96 bg-primary/20 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
            <span className="material-symbols-outlined font-bold">history</span>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Recent Codes</p>
            <div className="flex gap-2">
              <Badge variant="outline" className="font-mono text-[10px]">8471</Badge>
              <Badge variant="outline" className="font-mono text-[10px]">9983</Badge>
            </div>
          </div>
        </Card>
        <Card className="p-6 border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
            <span className="material-symbols-outlined font-bold">verified</span>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Database Status</p>
            <p className="text-xs font-bold text-slate-900 dark:text-white">Updated March 2026</p>
          </div>
        </Card>
        <Card className="p-6 border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined font-bold">data_info_alert</span>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Codes</p>
            <p className="text-xs font-bold text-slate-900 dark:text-white">18,500+ Listed</p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-xl">
        <Table>
          <THead className="bg-slate-50 dark:bg-slate-800/50">
            <TR>
              <TH className="w-24">Type</TH>
              <TH className="w-32">HSN/SAC Code</TH>
              <TH>Description</TH>
              <TH className="text-center w-32">GST Rate</TH>
              <TH className="text-right w-32">Action</TH>
            </TR>
          </THead>
          <TBody>
            {filteredResults.length > 0 ? (
              filteredResults.map((item, idx) => (
                <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <TD>
                    <Badge variant="subtle" color={item.type === 'HSN' ? 'blue' : 'violet'}>
                      {item.type}
                    </Badge>
                  </TD>
                  <TD className="font-mono text-sm font-black text-primary italic underline-offset-4 decoration-primary/30">
                    {item.code}
                  </TD>
                  <TD className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </TD>
                  <TD className="text-center font-black text-emerald-600 dark:text-emerald-400">
                    {item.rate}
                  </TD>
                  <TD className="text-right">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 min-w-0" onClick={() => alert(`Copied code ${item.code}`)}>
                      <span className="material-symbols-outlined text-sm">content_copy</span>
                    </Button>
                  </TD>
                </TR>
              ))
            ) : (
              <TR>
                <TD colSpan={5} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-4xl text-slate-300">search_off</span>
                    <p className="text-slate-500 font-medium">No tax codes found matching your search.</p>
                    <Button variant="outline" size="sm" onClick={() => setSearchTerm('')}>Clear Filters</Button>
                  </div>
                </TD>
              </TR>
            )}
          </TBody>
        </Table>
      </Card>

      <div className="flex justify-center gap-4">
        <Button variant="ghost" className="text-slate-500 text-xs font-bold uppercase tracking-widest"><span className="material-symbols-outlined text-sm mr-2">download_for_offline</span>Download Full Master List (PDF)</Button>
        <Button variant="ghost" className="text-slate-500 text-xs font-bold uppercase tracking-widest"><span className="material-symbols-outlined text-sm mr-2">help</span>Report Incorrect Code</Button>
      </div>
    </div>
  );
};

export default HSNFinder;



