import React from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

const Testimonial = () => {
  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-[#F8F9FA] border border-gray-100 rounded-[32px] px-8 py-14 md:py-16 text-center shadow-[0_4px_24px_rgba(0,0,0,0.01)]"
        >
          {/* Stars */}
          <div className="flex items-center justify-center gap-1.5 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={30} className="fill-[#E05A10] text-[#E05A10]" strokeWidth={0} />
            ))}
          </div>

          {/* Quote */}
          <h2 className="text-xl md:text-[28px] font-bold tracking-tight text-[#111827] max-w-3xl mx-auto leading-[1.3] mb-6">
            "ManageMyBills makes invoices so easy. One click and 30 minutes later we get paid!"
          </h2>

          {/* Author */}
          <p className="cursive text-lg md:text-xl text-gray-500/90 font-medium">
            Marcel Kargul, founder of Kargul Studio
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonial;
