import React from 'react';
import { motion } from 'framer-motion';
import { Receipt, ShieldCheck, Zap, BarChart3, Users, Globe } from 'lucide-react';
import featureVisuals from '../assets/feature-visuals.png';

const BentoFeatures = () => {
  const features = [
    {
      title: 'Smart Invoicing',
      description: 'Generate professional, GST-ready invoices in seconds with automatic tax calculation and HSN integration.',
      icon: <Receipt className="text-primary" size={32} />,
      size: 'large',
      image: featureVisuals,
      color: 'bg-primary/5',
    },
    {
      title: 'Bank-Grade Security',
      description: 'Your financial data is encrypted with 256-bit SSL and stored in secure, regional data centers.',
      icon: <ShieldCheck className="text-green-500" size={32} />,
      size: 'small',
      color: 'bg-green-500/5',
    },
    {
      title: 'Automated GSTR',
      description: 'Automate your GSTR-1 and GSTR-3B filings with one-click data export.',
      icon: <Zap className="text-amber-500" size={32} />,
      size: 'small',
      color: 'bg-amber-500/5',
    },
    {
      title: 'Multi-Entity Ledger',
      description: 'Manage multiple businesses and branches from a single unified ecosystem with consolidated reporting.',
      icon: <Globe className="text-indigo-500" size={32} />,
      size: 'medium',
      color: 'bg-indigo-500/5',
    },
    {
      title: 'Real-time Analytics',
      description: 'Gain deep insights into your cash flow, outstanding payments, and tax liabilities with interactive charts.',
      icon: <BarChart3 className="text-rose-500" size={32} />,
      size: 'medium',
      color: 'bg-rose-500/5',
    },
  ];

  return (
    <section id="solutions" className="py-24 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6"
          >
            Pillars of Financial Control.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            A comprehensive suite of tools designed to handle the complexity of modern business billing.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 h-auto">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              className={`group relative overflow-hidden p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 transition-all ${
                feature.size === 'large' ? 'md:col-span-4 h-[400px]' : 
                feature.size === 'medium' ? 'md:col-span-3 h-[300px]' : 
                'md:col-span-2 h-[300px]'
              } ${feature.color}`}
            >
              <div className="relative z-10 flex flex-col h-full">
                <div className="mb-6 p-3 bg-white dark:bg-slate-800 w-fit rounded-2xl shadow-sm">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {feature.image && (
                <div className="absolute right-0 bottom-0 w-1/2 h-2/3 opacity-20 group-hover:opacity-100 transition-opacity duration-500">
                  <img src={feature.image} alt={feature.title} className="w-full h-full object-contain object-right-bottom" />
                </div>
              )}
              
              <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/20 dark:to-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BentoFeatures;
