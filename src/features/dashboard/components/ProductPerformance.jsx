import React from 'react';

const ProductPerformance = () => {
  const products = [
    { name: 'Wireless Earbuds Pro', value: '$12,400', percentage: 85 },
    { name: 'Smart Watch Series 7', value: '$9,820', percentage: 65 },
    { name: 'Bluetooth Speaker Mini', value: '$7,150', percentage: 45 },
    { name: 'USB-C Hub Multiport', value: '$4,300', percentage: 25 },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-full">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Top 5 Products</h4>
      <div className="space-y-5">
        {products.map((product) => (
          <div key={product.name} className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span className="truncate pr-4">{product.name}</span>
              <span className="text-slate-900 dark:text-slate-300 flex-shrink-0">{product.value}</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-1000" 
                style={{ width: `${product.percentage}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductPerformance;



