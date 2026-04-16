import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';

const CTA = () => {
  return (
    <section className="py-24 bg-white px-6">
      <div className="max-w-6xl mx-auto relative group">
        <div className="relative bg-[#111111] rounded-[3rem] p-12 md:p-24 overflow-hidden border border-white/5 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          {/* Subtle Ambient Refractions */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 opacity-50" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-fuchsia-500/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 opacity-50" />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative z-10 flex flex-col items-center text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-white/70 font-bold text-[10px] uppercase tracking-[0.2em] mb-8">
              <Sparkles size={14} className="text-blue-400" />
              Start automating today
            </div>
            
            <h2 className="text-4xl md:text-7xl font-bold text-white mb-8 leading-[1.05] tracking-tight-titles max-w-4xl">
              Ready to automate your <br />
              <span className="text-gradient">financial ecosystem?</span>
            </h2>
            
            <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl leading-relaxed font-semibold">
              Join 12,000+ businesses that run their GST billing on autopilot. No spreadsheets, no CA calls, no missed deadlines.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <a
                href={`${import.meta.env.VITE_APP_URL}/`}
                className="h-16 px-12 bg-white text-black rounded-2xl font-bold text-xl hover:bg-gray-100 transition-all flex items-center justify-center gap-2 shadow-2xl shadow-white/5"
              >
                Get started
                <ArrowUpRight size={24} />
              </a>
              <a 
                href={`${import.meta.env.VITE_APP_URL}/`}
                className="text-white/60 hover:text-white font-bold text-xl transition-colors flex items-center gap-2"
              >
                Try free
                <ArrowUpRight size={20} className="text-white/20" />
              </a>
            </div>
            
            <p className="mt-8 text-sm font-bold text-gray-600">No credit card required</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
