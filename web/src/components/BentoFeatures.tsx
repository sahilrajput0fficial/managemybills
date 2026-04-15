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
  variant?: 'default' | 'blue' | 'yellow' | 'pink';
}

import PixelCard from './ui/PixelCard';

const FeatureBox = ({ icon: Icon, title, description, delay = 0, variant = 'default' }: FeatureCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      viewport={{ once: true }}
      className="flex flex-col bg-white h-full"
    >
      <PixelCard 
        variant={variant}
        className="w-full h-full border-gray-100 border-b group-last:border-b-1 md:group-[:nth-child(3)]:border-b-1 md:group-odd:border-r-1 flex flex-col items-center justify-center p-12 py-12 text-center bg-white"
      >
        <div className="relative z-10 w-16 h-16 border-2 border-gray-100 bg-white rounded-xl shadow-[0_15px_40px_-10px_rgba(0,0,0,0.08)] flex items-center justify-center group-hover:scale-105 group-hover:-rotate-2 transition-all duration-500 border border-gray-50 mb-8">
          <Icon size={28} className="text-purple-500" strokeWidth={1.5} />
        </div>
        
        <div className="relative z-10 max-w-sm mx-auto">
          <h3 className="text-xl font-extrabold text-black mb-4 tracking-tight">{title}</h3>
          <p className="text-gray-500 leading-relaxed font-normal">{description}</p>
        </div>
      </PixelCard>
    </motion.div>
  );
};

const BentoFeatures = () => {
  return (
    <section id="features" className="py-24 md:py-48 bg-white overflow-hidden">
      <div className="max-w-5xl mx-auto px-6">
        {/* Left-aligned Header */}
        <div className="mb-24 flex flex-col items-start text-left">
          <motion.span 
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-[11px] font-black uppercase tracking-[0.3em] text-gradient mb-4"
          >
            The Engine
          </motion.span>
          <div className="flex flex-row space-between justify-between">
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl lg:text-5xl font-black text-black tracking-tight-titles mb-8 leading-[0.95]"
          >
            Compliance meets<br />
            high-velocity 
            <br />
            growth.
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-md md:text-lg lg:text-xl text-gray-500 max-w-3xl font-medium leading-tight"
          >
            Powerful tools designed for the modern 
            <br />
            architectural ledger,
            <br className="hidden md:block" />
            keeping your billing precise while you scale.
          </motion.p>
          </div>
        </div>

        {/* Minimalist Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 bg-white">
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
            variant="default"
          />
          <FeatureBox 
            icon={Zap}
            title="Instant Invoicing"
            description="Generate high-converting invoices in seconds with multi-vertical templates."
            delay={0.3}
            variant="yellow"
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
