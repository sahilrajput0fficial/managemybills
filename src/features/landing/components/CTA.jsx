import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const CTA = () => {
  return (
    <section className="px-6 md:px-12 py-24 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative bg-primary rounded-[40px] overflow-hidden p-12 md:p-24 shadow-2xl shadow-primary/30"
        >
          {/* Abstract Decorations */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[300px] h-[300px] bg-indigo-400/20 rounded-full blur-2xl" />

          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2 text-indigo-200 font-bold uppercase tracking-widest text-xs mb-8"
            >
              <Sparkles size={16} /> Ready to Scale Your Business?
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight max-w-4xl"
            >
              Experience the precision <br /> of architectural billing.
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="text-xl text-indigo-100/80 mb-12 max-w-2xl"
            >
              Join 5,000+ businesses who have modernized their financial infrastructure with ManageMyBills. Start your 30-day journey today.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link
                to="/signup"
                className="px-10 py-5 bg-white text-primary rounded-2xl font-black text-lg shadow-xl hover:bg-slate-50 hover:scale-105 transition-all flex items-center gap-2 group"
              >
                Get Started Now <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="px-10 py-5 border-2 border-white/20 text-white rounded-2xl font-black text-lg hover:bg-white/10 transition-all">
                Contact Sales
              </button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
