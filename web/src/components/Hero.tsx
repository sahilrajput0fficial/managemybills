import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const Hero = () => {
  return (
    <section
      className="relative overflow-hidden bg-[#F5F5F7] flex flex-col"
      style={{ minHeight: '100vh', backgroundColor: '#F2F2F4' }}
    >
      {/* ── Paperclip – left side, ~35% from top ── */}
      <motion.img
        src="/assets/Untitled_design-removebg-preview.png"
        alt=""
        aria-hidden="true"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        style={{ rotate: -35 }}
        className="absolute md:w-60 lg:w-160 left-[-6%] top-[24%]  pointer-events-none select-none z-10"
      />

      {/* ── Laptop – top-right, partially cropped off edge ── */}
      <motion.img
        src="/assets/laptop.png"
        alt=""
        aria-hidden="true"
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        style={{ rotate: 8 }}
        className="absolute -right-[22%] md:-right-[14%] lg:-right-[25%] -top-[2%] w-[460px] md:w-[560px] lg:w-[680px] pointer-events-none select-none z-0 drop-shadow-[0_30px_60px_rgba(0,0,0,0.15)]"
      />

      {/* ── Hero copy – centered ── */}
      <div className="relative z-20 flex flex-col items-center text-center px-4 pt-10 md:pt-32 pb-0">

        {/* Badge */}
        
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-7 bg-violet-50/70 grad-text border border-violet-100 text-violet-600 inline-flex items-center px-4 py-1.5 rounded-full font-semibold text-[13px] shadow-sm backdrop-blur-sm"
        >
          <motion.span className='mr-1.5 text-violet-500'>
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-sparkles" aria-hidden="true">
              <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594 1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path>
              <path d="M20 2v4"></path>
              <path d="M22 4h-4"></path>
              <circle cx="4" cy="20" r="2"></circle>
            </svg>
          </motion.span>
          Built for Indian freelancers & businesses
        </motion.span>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.55 }}
          className="text-[52px] md:text-[68px] lg:text-[80px] font-black tracking-[-0.03em] text-gray-900 leading-[1.07] mb-6"
        >
          Invoice like a pro. <br className="hidden sm:block" />
          <span className="text-gradient">Get paid faster.</span>
        </motion.h1>

        {/* Sub-copy */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.55 }}
          className="text-[17px] md:text-[18px] text-[#6B7280] font-normal leading-[1.65] mb-9 max-w-[640px]"
        >
          100% GST-compliant invoices with CGST, SGST & IGST calculated automatically.
          <br className="hidden sm:block" />
          Send in one tap, track every rupee.
        </motion.p>

        {/* CTA */}
        <motion.a
          href={`${import.meta.env.VITE_APP_URL || ''}/signup`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center justify-center h-[52px] px-9 rounded-full bg-[#0F172A] text-white font-semibold text-[15px] shadow-lg hover:bg-black transition-colors mb-9"
        >
          Send my first invoice →
        </motion.a>

        {/* Feature bullets */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-5 md:gap-7"
        >
          {[
            { label: 'GSTIN Verified', suffix: null, suffixColor: '' },
            { label: 'GSTR-1 Ready', suffix: null, suffixColor: '' },
            { label: 'WhatsApp & Email', suffix: null, suffixColor: '' },
          ].map(({ label, suffix, suffixColor }) => (
            <div key={label} className="flex items-center gap-2.5">
              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-violet-50 flex items-center justify-center">
                <Check size={11} strokeWidth={3.5} className="text-violet-600" />
              </div>
              <span className="text-gray-600 font-medium text-[14px]">
                {label}
                {suffix && (
                  <span style={{ color: suffixColor }} className="ml-1.5 text-[12px] font-semibold">
                    {suffix}
                  </span>
                )}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Invoice – bottom center, cropped by fold ── */}
      <div className="relative z-10 flex flex-row  gap-4 justify-center mt-auto pt-10 md:w-[50vw] lg:w-[60vw]">

        <motion.img
          src="/assets/keyboard.png"
          alt="Invoice text"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-[640px] md:w-[760px] lg:w-[860px] max-w-[92vw] object-contain"
          style={{ marginBottom: '-14%' }}
        />
        <motion.img
          src="/assets/invoices.png"
          alt="Invoice preview"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-[640px] md:w-[760px] lg:w-[860px] max-w-[92vw] object-contain"
          style={{ marginBottom: '-14%' }}
        />

        <motion.img
          src="/assets/binder-clip.png"
          alt="Binder Clip"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-[320px] md:w-[70px] lg:w-[320px] max-w-[92vw] object-contain"
          style={{ marginBottom: '-14%' }}
        />
      </div>
    </section>
  );
};

export default Hero;
