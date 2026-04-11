import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';

const SampleTemplates = () => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 'import',
      title: 'Data Import Master Templates',
      subtitle: 'Standardized structures for bulk data ingestion into the platform.',
      templates: [
        { 
          id: '1', 
          name: 'Parties & Contacts', 
          desc: 'Client and vendor database structure with GST and addressing fields.', 
          icon: 'groups', 
          color: 'blue',
          links: { CSV: '/templates/parties_template.csv', XLSX: '/templates/parties_template.csv', JSON: '/templates/parties_template.json' }
        },
        { 
          id: '2', 
          name: 'Item Master (HSN)', 
          desc: 'Product and service listing with HSN/SAC codes and tax rates.', 
          icon: 'inventory_2', 
          color: 'emerald',
          links: { CSV: '/templates/items_template.csv', XLSX: '/templates/items_template.csv', JSON: '/templates/items_template.json' }
        },
        { 
          id: '3', 
          name: 'Opening Balances', 
          desc: 'Ledger migration template for initial account balances.', 
          icon: 'account_balance_wallet', 
          color: 'amber',
          links: { CSV: '/templates/opening_balances_template.csv', XLSX: '/templates/opening_balances_template.csv' }
        },
        { 
          id: '4', 
          name: 'Expense Categories', 
          desc: 'Bulk setup for custom expense and indirect tax buckets.', 
          icon: 'payments', 
          color: 'rose',
          links: { CSV: '/templates/expense_categories_template.csv', XLSX: '/templates/expense_categories_template.csv' }
        },
        { 
          id: '5', 
          name: 'Invoices', 
          desc: 'Comprehensive bulk import template supporting multi-item invoices, tax details, and payment modes.', 
          icon: 'receipt', 
          color: 'orange',
          links: { 
            CSV: '/templates/invoice_template.csv', 
            XLSX: '/templates/invoice_template.xlsx', 
            PDF: '/templates/sample.pdf', 
            JSON: '/templates/invoice_template.json' 
          }
        },
      ]
    },
    {
      id: 'business',
      title: 'Professional Business Documents',
      subtitle: 'Ready-to-print standardized forms for daily operation movements.',
      templates: [
        { id: '5', name: 'Delivery Challan', desc: 'Standard movement of goods document (non-taxable).', icon: 'local_shipping', color: 'violet' },
        { id: '6', name: 'Purchase Order', desc: 'Official order placement document for vendors.', icon: 'shopping_cart', color: 'orange' },
        { id: '7', name: 'Sales Quotation', desc: 'Professional price estimation and offer document.', icon: 'request_quote', color: 'indigo' },
        { id: '8', name: 'Payment Voucher', desc: 'Internal record for cash/bank payments and receipts.', icon: 'receipt', color: 'primary' },
      ]
    }
  ];

  const formats = [
    { ext: 'CSV', icon: 'csv', label: 'Comma Separated' },
    { ext: 'XLSX', icon: 'table_view', label: 'Excel Sheet' },
    { ext: 'JSON', icon: 'code', label: 'Data Object' },
    { ext: 'PDF', icon: 'picture_as_pdf', label: 'Printable Doc' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-24 text-left">
      {/* Header */}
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
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Templates Repository</h1>
            <p className="text-slate-500 dark:text-slate-400">Download standardized business structures in multiple formats for seamless integration.</p>
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Version Control</span>
            <Badge variant="subtle" className="font-mono text-primary bg-primary/10 border-none">v2.0.4</Badge>
        </div>
      </div>

      {categories.map((cat) => (
        <div key={cat.id} className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight italic flex items-center gap-3">
              <span className="size-2 rounded-full bg-primary block"></span>
              {cat.title}
            </h2>
            <p className="text-sm font-medium text-slate-500 ml-5">{cat.subtitle}</p>
          </div>

          <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
            <Table>
              <THead className="bg-slate-50 dark:bg-slate-800/50">
                <TR>
                  <TH className="w-16"></TH>
                  <TH>Template Name & Description</TH>
                  <TH className="text-center w-[400px]">Available Formats (Click to Download)</TH>
                </TR>
              </THead>
              <TBody>
                {cat.templates.map((template) => (
                  <TR key={template.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-200">
                    <TD>
                      <div className={`size-12 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm ${
                        template.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20' :
                        template.color === 'emerald' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/20' :
                        template.color === 'amber' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/20' :
                        template.color === 'rose' ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/20' :
                        template.color === 'violet' ? 'bg-violet-100 text-violet-600 dark:bg-violet-900/20' :
                        template.color === 'indigo' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20' :
                        template.color === 'primary' ? 'bg-primary/10 text-primary' :
                        'bg-orange-100 text-orange-600 dark:bg-orange-900/20'
                      }`}>
                        <span className="material-symbols-outlined text-xl font-bold">{template.icon}</span>
                      </div>
                    </TD>
                    <TD>
                      <p className="text-base font-black text-slate-900 dark:text-white mb-0.5">{template.name}</p>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-md">{template.desc}</p>
                    </TD>
                    <TD>
                      <div className="flex justify-center gap-2">
                        {formats.map((f) => (
                          <button
                            key={f.ext}
                            title={template.links?.[f.ext] ? `Download as ${f.label}` : `${f.ext} not available`}
                            className={`flex flex-col items-center justify-center size-14 rounded-2xl border-2 transition-all group/btn outline-none active:scale-90 ${
                                template.links?.[f.ext] 
                                    ? 'border-slate-100 dark:border-slate-800 hover:border-primary hover:bg-primary/5 hover:text-primary text-slate-400' 
                                    : 'border-slate-50 dark:border-slate-900/30 opacity-40 cursor-not-allowed text-slate-300 dark:text-slate-700'
                            }`}
                            onClick={() => {
                                if (template.links?.[f.ext]) {
                                    const link = document.createElement('a');
                                    link.href = template.links[f.ext];
                                    link.download = `${template.name.toLowerCase().replace(/ /g, '_')}_template.${f.ext.toLowerCase()}`;
                                    link.click();
                                }
                            }}
                          >
                            <span className="material-symbols-outlined text-xl mb-0.5">{f.icon}</span>
                            <span className="text-[8px] font-black tracking-widest uppercase">{f.ext}</span>
                          </button>
                        ))}
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>

            </Table>
          </Card>
        </div>
      ))}

      {/* Modern Info Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="p-8 bg-slate-900 rounded-[32px] text-white flex flex-col justify-between group overflow-hidden relative shadow-2xl">
            <div className="relative z-10 space-y-4">
                <Badge className="bg-primary/20 text-primary border-none text-[10px] font-black uppercase tracking-[0.3em]">Support Center</Badge>
                <h4 className="text-2xl font-black italic tracking-tighter">Need a specialized format?</h4>
                <p className="text-slate-400 text-xs leading-relaxed max-w-xs">Our enterprise support can help build custom mapping bridges for your legacy ERP data ingestion.</p>
                <Button className="bg-white text-slate-900 hover:bg-slate-100 font-black text-xs uppercase tracking-widest h-12 rounded-xl mt-4">Contact Enterprise Support</Button>
            </div>
            <div className="absolute top-0 right-0 p-8 opacity-5 transition-transform group-hover:scale-110">
                <span className="material-symbols-outlined text-9xl">help_center</span>
            </div>
        </div>

        <div className="p-8 bg-primary/5 dark:bg-primary/5 rounded-[32px] border-2 border-primary/10 border-dashed flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-4">
                <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[10px] font-black uppercase tracking-[0.3em]">Compliance Check</Badge>
                <h4 className="text-2xl font-black italic tracking-tighter text-slate-900 dark:text-white pr-20">All templates are FY 25-26 complaint</h4>
                <p className="text-slate-500 text-xs leading-relaxed">Standard formats are updated monthly to ensure alignment with latest GST council amendments and HSN definitions.</p>
            </div>
            <div className="absolute top-8 right-8">
                <span className="material-symbols-outlined text-emerald-500 text-5xl font-bold">verified_user</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SampleTemplates;



