import React from 'react';
import { motion } from 'framer-motion';

const Marquee = () => {
  const partners = [
    'VERTEX', 'QUANTUM_AI', 'LUMINA', 'GLOBAL_LOGISTICS', 'NEXUS_CORP', 'STRATA',
    'ORBIT', 'ZENITH', 'PULSE', 'ECHO_CODE', 'VOID'
  ];

  return (
    <section className="py-16 bg-slate-50 dark:bg-slate-950/50 border-y border-slate-100 dark:border-slate-800 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 text-center md:text-left">
          Trusted by 5,000+ Enterprise Ecosystems
        </p>
      </div>

      <div className="relative flex overflow-hidden">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: 25,
              ease: "linear",
            },
          }}
          className="flex flex-none gap-24 items-center whitespace-nowrap px-12"
        >
          {partners.map((partner, i) => (
            <span key={i} className="text-2xl md:text-3xl font-black text-slate-300 dark:text-slate-700 hover:text-primary transition-colors cursor-default">
              {partner}
            </span>
          ))}
          {/* Duplicate for seamlessness */}
          {partners.map((partner, i) => (
            <span key={`dup-${i}`} className="text-2xl md:text-3xl font-black text-slate-300 dark:text-slate-700 hover:text-primary transition-colors cursor-default">
              {partner}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Marquee;
