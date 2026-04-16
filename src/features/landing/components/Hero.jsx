import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import dashboardPreview from '../assets/dashboard-preview.png';

const Hero = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <section className="relative pt-32 pb-20 overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Abstract Background Orbs */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="z-10"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary font-bold text-xs uppercase tracking-widest mb-6">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            V2.0 is now live
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white leading-[1.1] mb-8">
            The Intelligent <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-600">GST Ledger</span> <br />
            for Enterprise.
          </motion.h1>

          <motion.p variants={itemVariants} className="text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed max-w-xl">
            Automate your compliance, manage multi-entity billing, and gain real-time financial clarity with the world's most sophisticated architectural ledger.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-4 mb-12">
            <button className="px-8 py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-primary/40 transition-all flex items-center gap-2 group">
              Start Free Trial <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
              <Play size={20} fill="currentColor" /> Watch Demo
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-x-8 gap-y-4">
            {['No credit card required', 'GST compliant', '24/7 Support'].map((text) => (
              <div key={text} className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <CheckCircle2 size={18} className="text-green-500" />
                {text}
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, x: 50 }}
          whileInView={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
          className="relative lg:block"
        >
          {/* Dashboard Frame */}
          <div className="relative z-10 bg-white dark:bg-slate-900 p-2 rounded-[32px] shadow-2xl shadow-indigo-500/20 border border-slate-200 dark:border-slate-800">
            <div className="bg-slate-100 dark:bg-slate-800 rounded-[24px] overflow-hidden">
              <img 
                src={dashboardPreview} 
                alt="Dashboard Preview" 
                className="w-full h-auto object-cover transform hover:scale-105 transition-transform duration-700" 
              />
            </div>
          </div>

          {/* Floating Element 1 */}
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-10 -right-10 z-20 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 hidden xl:block"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">GST Filing</p>
                <p className="text-lg font-black text-slate-900 dark:text-white">STATUS: READY</p>
              </div>
            </div>
          </motion.div>

          {/* Floating Element 2 */}
          <motion.div
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-10 -left-10 z-20 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 hidden xl:block"
          >
            <p className="text-xs font-bold text-slate-400 uppercase mb-2">Revenue Growth</p>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white">+42.5%</span>
              <div className="flex gap-1 mb-1">
                {[4, 7, 5, 9, 6].map((h, i) => (
                  <div key={i} className="w-1.5 bg-primary rounded-full" style={{ height: `${h * 4}px` }} />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
