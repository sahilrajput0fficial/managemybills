import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Calculator, BarChart3, Receipt, Globe } from 'lucide-react';

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  className?: string;
  delay?: number;
  accentColor?: "blue" | "indigo" | "fuchsia";
  variant?: 'default' | 'blue' | 'yellow' | 'pink' | 'green' | 'purple';
}

import PixelCard from './ui/PixelCard';

const FeatureBox = ({ icon: Icon, title, description, delay = 0, variant = 'default' }: FeatureCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      viewport={{ once: true }}
      className="flex flex-col bg-white h-full md:aspect-[2/1] group"
    >
      <PixelCard 
        variant={variant}
        className="w-full h-full border-gray-100 border-b md:border-r group-[:nth-child(even)]:md:border-r-0 group-[:nth-last-child(-n+2)]:md:border-b-0 flex flex-col items-center justify-center p-8 text-center bg-white"
      >
        <div className="relative z-10 w-14 h-14 border-2 border-gray-100 bg-white rounded-xl shadow-[0_15px_40px_-10px_rgba(0,0,0,0.08)] flex items-center justify-center group-hover:scale-105 group-hover:-rotate-2 transition-all duration-500 mb-6">
          <Icon size={24} className="text-purple-500" strokeWidth={1.5} />
        </div>
        
        <div className="relative z-10 max-w-sm mx-auto">
          <h3 className="text-lg font-extrabold text-black mb-2 tracking-tight">{title}</h3>
          <p className="text-sm text-gray-500 leading-relaxed font-normal px-4">{description}</p>
        </div>
      </PixelCard>
    </motion.div>
  );
};

const BentoFeatures = () => {
  return (
    <section id="features" className="py-8 md:py-24 bg-white overflow-hidden">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header Section */}
        <div className="mb-20">
          <motion.span 
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-[11px] font-black uppercase tracking-[0.3em] mb-6 text-gradient"
          >
            The Engine
          </motion.span>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-3xl md:text-5xl font-black text-black tracking-tight-titles leading-[0.95]"
            >
              Compliance meets<br />
              high-velocity growth.
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="text-gray-500 max-w-sm font-medium leading-relaxed"
            >
              Powerful tools designed for the modern architectural ledger, keeping your billing precise while you scale.
            </motion.p>
          </div>
        </div>

        {/* Minimalist Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-gray-100">
          <FeatureBox 
            icon={Calculator}
            title="Real-time GST Calculation"
            description="Our high-fidelity engine handles CGST, SGST, and IGST with granular precision."
            delay={0.1}
            variant="blue"
          />
          <FeatureBox 
            icon={Shield}
            title="ISO 27001 Certified"
            description="Enterprise-grade security. Your financial data is encrypted to global standards."
            delay={0.2}
            variant="purple"
          />
          <FeatureBox 
            icon={Zap}
            title="Instant Invoicing"
            description="Generate high-converting invoices in seconds with multi-vertical templates."
            delay={0.3}
            variant="green"
          />
          <FeatureBox 
            icon={BarChart3}
            title="Advanced Analytics"
            description="Deep insights into your revenue streams and tax liabilities with visual ledger reporting."
            delay={0.4}
            variant="pink"
          />
        </div>
      </div>
    </section>
  );
};

export default BentoFeatures;
