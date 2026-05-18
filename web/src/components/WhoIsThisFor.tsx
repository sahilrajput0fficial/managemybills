import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Building2, Users, ClipboardList, Store, Globe } from 'lucide-react';

interface AudienceCard {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  description: string;
}

const audiences: AudienceCard[] = [
  {
    title: 'Freelancers',
    icon: UserPlus,
    iconColor: '#0088ff',
    iconBg: 'rgba(0, 136, 255, 0.1)',
    description: 'Make more profit on every project and get paid faster with automatic nudges and no subscription fees.',
  },
  {
    title: 'Agencies',
    icon: Building2,
    iconColor: '#d946ef',
    iconBg: 'rgba(217, 70, 239, 0.1)',
    description: "Reclaim billable hours and shift your team's focus from admin to growth with our accounting sync.",
  },
  {
    title: 'Consultants',
    icon: Users,
    iconColor: '#8b5cf6',
    iconBg: 'rgba(139, 92, 246, 0.1)',
    description: 'Target high ticket clients thanks to improved cash flow and a professional payment experience.',
  },
  {
    title: 'Contractors',
    icon: ClipboardList,
    iconColor: '#16a34a',
    iconBg: 'rgba(22, 163, 74, 0.1)',
    description: 'Get paid on the job and book bigger projects with increased working capital from same day payouts.',
  },
  {
    title: 'eCommerce',
    icon: Store,
    iconColor: '#ca8a04',
    iconBg: 'rgba(202, 138, 4, 0.1)',
    description: 'Fund your next inventory run free from frozen capital worries thanks to our direct bank payments.',
  },
  {
    title: 'Cross border',
    icon: Globe,
    iconColor: '#dc2626',
    iconBg: 'rgba(220, 38, 38, 0.1)',
    description: 'Reach new markets and win global contracts with a faster strategy to capture local payments.',
  },
];

const WhoIsThisFor = () => {
  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grad-text text-[12px] font-bold uppercase tracking-[0.25em] mb-4 inline-block text-violet-600"
          >
            Who is this for?
          </motion.span>
          
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-[44px] font-black text-gray-900 leading-[1.15] tracking-[-0.03em] max-w-2xl mx-auto"
          >
            We designed an invoice that works harder for your business
          </motion.h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {audiences.map((aud, index) => {
            const Icon = aud.icon;
            return (
              <motion.div
                key={aud.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="bg-[#F8F9FA]/80 border border-gray-100/80 rounded-[24px] p-8 hover:shadow-[0_12px_32px_rgba(0,0,0,0.015)] transition-all duration-300 group hover:-translate-y-1"
              >
                {/* Title & Icon Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    style={{ backgroundColor: aud.iconBg }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  >
                    <Icon size={16} style={{ color: aud.iconColor }} strokeWidth={2.5} />
                  </div>
                  <h3 className="text-[18px] font-bold text-gray-900 tracking-tight">
                    {aud.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-[14px] text-gray-500 font-medium leading-relaxed">
                  {aud.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhoIsThisFor;
