import React from 'react';

const partners = [
  'Microsoft', 'Google Cloud', 'AWS', 'Razorpay', 'Stripe', 'Plaid', 'Mercury', 'Zoho',
];

// Duplicate for seamless loop — CSS animation translates -50% which = exactly 1 copy
const items = [...partners, ...partners];

const Marquee = () => {
  return (

    <div className="py-14 bg-white border-y border-gray-100/80 overflow-hidden">
      <div className="flex items-center justify-center mb-4 text-gray-500 font-semibold text-lg">Trusted by 5,000+ businesses & freelancers</div>
      <div className="relative flex overflow-hidden group">
        <div
          className="flex gap-20 whitespace-nowrap items-center animate-marquee group-hover:[animation-play-state:paused]"
          style={{ minWidth: 'max-content' }}
        >
          {items.map((partner, i) => (
            <span
              key={i}
              className="text-2xl md:text-3xl font-black text-gray-200 hover:text-gray-500 transition-colors duration-300 cursor-default tracking-tighter select-none"
            >
              {partner}
            </span>
          ))}
        </div>

        {/* Fading edges */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
      </div>
    </div>
  );
};

export default Marquee;
