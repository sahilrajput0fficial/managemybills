import React from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const ImportProductsModal = ({ isOpen, onClose, onConfirm }) => {
  // Mock Data for preview
  const previewData = [
    { sku: 'P001', name: 'Wireless Mouse M350', price: '$25.00', stock: 150, status: 'valid' },
    { sku: 'P002', name: 'Mechanical Gaming Keyboard', price: '$89.00', stock: 0, status: 'invalid', error: 'Out of stock error' },
    { sku: 'P003', name: 'USB-C Multi-port Hub', price: '$45.00', stock: 200, status: 'valid' },
    { sku: 'P004', name: 'Ergonomic Monitor Stand', price: '$30.00', stock: 50, status: 'valid' },
    { sku: 'P005', name: 'Leather Laptop Sleeve', price: '$20.00', stock: 300, status: 'valid' },
  ];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="" // Custom header used instead
      className="max-w-4xl"
      footer={null} // Custom footer used instead
    >
      <div className="-m-6 flex flex-col max-h-[85vh]">
        {/* Custom Header */}
        <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Import Products</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Step 2 of 3: Preview and validate your data</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/30">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="flex items-center gap-4 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <span className="material-symbols-outlined">list_alt</span>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Rows</p>
                <p className="text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">52</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 rounded-2xl border border-rose-200 dark:border-rose-900/30 bg-rose-50/50 dark:bg-rose-900/10 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/40 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-inner">
                <span className="material-symbols-outlined">error</span>
              </div>
              <div>
                <p className="text-[10px] font-black text-rose-500/70 uppercase tracking-widest">Errors Found</p>
                <p className="text-3xl font-black text-rose-700 dark:text-rose-300 tabular-nums">3</p>
              </div>
            </div>
          </div>

          {/* Table Preview */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm transition-all duration-300">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">SKU</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Product Name</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Price</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Stock</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {previewData.map((row, idx) => (
                    <tr 
                      key={idx} 
                      className={`transition-colors duration-200 ${
                        row.status === 'invalid' 
                          ? 'bg-rose-50/50 dark:bg-rose-950/20 border-l-4 border-l-rose-500' 
                          : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <td className={`px-6 py-4 text-sm font-bold ${row.status === 'invalid' ? 'text-rose-700 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {row.sku}
                      </td>
                      <td className="px-6 py-4">
                        <div className={`text-sm font-medium ${row.status === 'invalid' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}`}>
                          {row.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm tabular-nums text-right font-bold text-slate-600 dark:text-slate-400">
                        {row.price}
                      </td>
                      <td className="px-6 py-4 text-sm text-center font-bold text-slate-600 dark:text-slate-400">
                        {row.stock}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                            row.status === 'valid' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/50' 
                              : 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-900/60'
                          }`}>
                            <span className={`size-1.5 rounded-full ${row.status === 'valid' ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`}></span>
                            {row.status}
                          </span>
                          {row.error && <p className="text-[10px] font-bold text-rose-500 dark:text-rose-400 pl-1 italic">{row.error}</p>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Summary Info */}
          <div className="mt-6 flex items-center gap-4 p-5 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/20 shadow-sm">
            <div className="size-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">info_i</span>
            </div>
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">
              <span className="text-primary font-black">48 products</span> will be imported successfully. <span className="text-rose-500 font-black">3 products</span> will be skipped due to validation errors.
            </p>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="px-8 py-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="px-6 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            Cancel Process
          </Button>
          <Button 
            variant="primary" 
            onClick={onConfirm}
            className="px-8 h-12 shadow-lg shadow-primary/25 text-[10px] font-black uppercase tracking-[0.2em]"
          >
            <span className="material-symbols-outlined text-lg mr-2">file_upload</span>
            Confirm Import
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ImportProductsModal;



