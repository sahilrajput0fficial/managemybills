import React from 'react';

const ProductPerformance = ({ products = [], loading }) => {
  const displayProducts = products.length > 0 ? products : [
    { name: '-', value: 0, percentage: 0 },
    { name: '-', value: 0, percentage: 0 },
    { name: '-', value: 0, percentage: 0 },
    { name: '-', value: 0, percentage: 0 },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-full min-h-[300px]">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Top performing Products</h4>
      <div className="space-y-5">
        {(loading ? displayProducts : products).map((product, index) => (
          <div key={`${product.name}-${index}`} className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span className="truncate pr-4">{product.name}</span>
              <span className="text-slate-900 dark:text-slate-300 flex-shrink-0">
                ₹{parseFloat(product.value || 0).toLocaleString()}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-50 dark:bg-slate-900/50 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-primary rounded-full transition-all duration-1000 ${loading ? 'animate-pulse opacity-20' : ''}`} 
                style={{ width: `${product.percentage}%` }}
              ></div>
            </div>
          </div>
        ))}

        {!loading && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="size-10 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center mb-3 text-slate-300">
              <span className="material-symbols-outlined text-2xl">shopping_cart</span>
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">No Sales Activity</p>
            <p className="text-[9px] text-slate-400 mt-1">Start selling to see performance</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPerformance;



