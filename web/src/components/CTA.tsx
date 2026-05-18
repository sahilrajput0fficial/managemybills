import React from 'react';
import { motion } from 'framer-motion';

const CTA = () => {
  return (
    <section className="py-20 md:py-28 bg-white px-6 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-[54px] font-black text-gray-900 leading-[1.1] tracking-[-0.03em] mb-4 max-w-2xl"
        >
          Send an invoice that gets you paid faster
        </motion.h2>

        {/* Sub-copy */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-[15px] md:text-[17px] text-gray-500/80 font-medium max-w-xl leading-relaxed mb-8"
        >
          Share a stunning invoice with lower fees. Send your payout <br className="hidden sm:block" />
          straight to your bank account or wallet.
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mb-14"
        >
          <a
            href={`${import.meta.env.VITE_APP_URL || ''}/signup`}
            className="inline-flex items-center justify-center h-[46px] px-7 rounded-full bg-black text-white font-bold text-[14px] shadow-lg shadow-black/10 hover:bg-gray-900 transition-colors"
          >
            Create an invoice
          </a>
        </motion.div>

        {/* Invoice Image */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.215, 0.610, 0.355, 1] }}
          className="w-full rounded-[32px] overflow-hidden border border-gray-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)]"
        >
          <img
            src="/assets/cta-invoice.png"
            alt="GST Invoice"
            className="w-full h-full hover:scale-[1.01] transition-transform duration-700"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
