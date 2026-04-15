import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Star } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative px-6 pt-24 pb-4 md:pt-48 md:pb-4 overflow-hidden bg-white">
      {/* Subtle Ambient Glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-16 lg:gap-8 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-start text-left"
          >
            {/* Rating Badge */}
            <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50/50 border border-orange-100/50">
              <div className="flex -space-x-1">
                <Star size={14} className="fill-orange-400 text-orange-400" />
              </div>
              <span className="text-[13px] font-bold text-gray-700 leading-none">
                Rated 4.9 out of 5
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-5xl lg:text-[72px] font-black tracking-tight-titles text-black leading-[1] mb-8">
              Billing Made Simple <br />
              <span className="text-gradient">Business </span> Made Smarter
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-gray-500 max-w-xl mb-4 leading-relaxed font-normal">
              Everything before the audit is ready, all in one place. Manage leads, automate tax calculations, and generate high-fidelity invoices.
            </p>

            {/* CTA Group */}
            <div className="flex flex-col items-start gap-4 mb-4">
              <div className="flex items-center gap-4">
                <a
                  href="/signup"
                  className="px-2 rounded-md pt-2 pb-2 bg-[#111111] text-white font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95 shadow-xl shadow-black/10"
                >
                  <ArrowUpRight size={20} />
                  Try free
                </a>
                <button className="px-2 rounded-md pt-2 pb-2 bg-white border border-gray-200 text-black font-bold text-[14px] hover:bg-gray-50 flex items-center gap-2 transition-all active:scale-95">
                  <ArrowUpRight size={20} className="text-gray-400" />
                  See pricing
                </button>
              </div>
              <p className="cursive text-lg font-medium text-gray-400 pl-2">No card required</p>
            </div>
          </motion.div>

          {/* Right Visual (Preview) */}
          {/* <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="relative lg:translate-x-12"
          >
            <div className="relative p-3 bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-gray-100">
              <div className="rounded-[2rem] overflow-hidden border border-gray-100 bg-[#FAFAFA]">
                <img
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2426"
                  alt="GST Biller Dashboard Interface"
                  className="w-full h-auto brightness-[1.02]"
                />
              </div>
              
              {/* Floating Badge */}
          {/* <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-8 top-1/4 p-4 bg-white rounded-2xl shadow-2xl border border-gray-50 z-20"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-500">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest leading-none mb-1">Status</p>
                    <p className="text-sm font-bold text-black leading-none">Compliant</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div> */}
        </div>
      </div>
    </section>
  );
};

export default Hero;
