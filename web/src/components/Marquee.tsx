import React from 'react';
import { motion } from 'framer-motion';

const Marquee = () => {
  const partners = [
    'Microsoft', 'Google Cloud', 'AWS', 'Razorpay', 'Stripe', 'Plaid', 'Mercury'
  ];

  return (
    <div className="py-16 bg-white  border-gray-100 overflow-hidden no-scrollbar">
      <div className="max-w-5xl mx-auto px-6 overflow-hidden no-scrollbar">
        
        <div className="relative flex overflow-x-hidden no-scrollbar group">
          <motion.div
            animate={{ x: [0, -1000] }}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: 'loop',
                duration: 40,
                ease: 'linear',
              },
            }}
            className="flex gap-24 whitespace-nowrap items-center min-w-full"
          >
            {[...partners, ...partners].map((partner, i) => (
              <span
                key={i}
                className="text-3xl md:text-4xl font-black text-gray-200 hover:text-black transition-all duration-300 cursor-default tracking-tighter"
              >
                {partner}
              </span>
            ))}
          </motion.div>
          {/* Fading Edges */}
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent z-10"></div>
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent z-10"></div>
        </div>
      </div>
    </div>
  );
};

export default Marquee;
