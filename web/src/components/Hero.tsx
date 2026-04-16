import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Star, CheckCircle2 } from 'lucide-react';

const InvoicePreview = () => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.35, duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
    className="relative mt-14 w-full max-w-xl"
  >
    {/* Ambient glow */}
    <div className="absolute inset-x-0 top-8 h-40 bg-gradient-brand opacity-[0.06] blur-3xl -z-10 rounded-full" />

    <div className="bg-white rounded-2xl shadow-[0_24px_80px_-16px_rgba(0,0,0,0.14)] border border-gray-100 p-6">
      {/* Invoice header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Tax Invoice</p>
          <p className="text-base font-black text-gray-900">#INV-2024-0042</p>
        </div>
        <span className="px-3 py-1 bg-green-50 text-green-600 text-[11px] font-bold rounded-full border border-green-100 flex items-center gap-1.5">
          <CheckCircle2 size={11} className="text-green-500" />
          GST Compliant
        </span>
      </div>

      {/* From / To */}
      <div className="grid grid-cols-2 gap-6 mb-5 pb-5 border-b border-gray-100">
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase mb-1.5 tracking-wider">From</p>
          <p className="text-sm font-semibold text-gray-800">Sahil Ventures Ltd.</p>
          <p className="text-xs text-gray-400 mt-0.5">GSTIN: 27AAPCE1234F1Z5</p>
        </div>
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase mb-1.5 tracking-wider">To</p>
          <p className="text-sm font-semibold text-gray-800">BuildFast Inc.</p>
          <p className="text-xs text-gray-400 mt-0.5">GSTIN: 29BBBFE2345G2Z6</p>
        </div>
      </div>

      {/* Line items */}
      <div className="bg-gray-50/80 rounded-xl p-4 mb-4">
        <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">
          <span>Description</span>
          <span>Amount</span>
        </div>
        {[
          { name: "Software Consulting (2 days)", hsn: "998314", amount: "₹40,000" },
          { name: "UI/UX Design Services", hsn: "998311", amount: "₹15,000" },
        ].map((item) => (
          <div key={item.name} className="flex justify-between items-center text-xs text-gray-700 py-2 border-t border-gray-100 first:border-0">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-gray-400 text-[10px]">HSN: {item.hsn}</p>
            </div>
            <span className="font-semibold">{item.amount}</span>
          </div>
        ))}
      </div>

      {/* Tax summary */}
      <div className="flex flex-col gap-1.5">
        {[
          { label: "Subtotal", value: "₹55,000", muted: true },
          { label: "CGST (9%)", value: "₹4,950", muted: true },
          { label: "SGST (9%)", value: "₹4,950", muted: true },
        ].map(({ label, value, muted }) => (
          <div key={label} className="flex justify-between text-xs text-gray-400">
            <span>{label}</span>
            <span>{value}</span>
          </div>
        ))}
        <div className="flex justify-between text-sm font-black text-gray-900 pt-2.5 border-t border-gray-200">
          <span>Total Payable</span>
          <span>₹64,900</span>
        </div>
      </div>
    </div>

    {/* Floating badge — GSTR-1 */}
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -right-4 top-6 bg-white border border-gray-100 rounded-xl shadow-[0_8px_30px_-4px_rgba(0,0,0,0.12)] px-3.5 py-2.5 flex items-center gap-2.5"
    >
      <span className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center">
        <CheckCircle2 size={13} className="text-violet-500" />
      </span>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Auto-filed</p>
        <p className="text-xs font-bold text-gray-900">GSTR-1 Ready</p>
      </div>
    </motion.div>

    {/* Floating badge — PDF */}
    <motion.div
      animate={{ y: [0, 8, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      className="absolute -left-4 bottom-10 bg-white border border-gray-100 rounded-xl shadow-[0_8px_30px_-4px_rgba(0,0,0,0.12)] px-3.5 py-2.5 flex items-center gap-2.5"
    >
      <span className="w-6 h-6 rounded-lg bg-fuchsia-100 flex items-center justify-center text-fuchsia-500 font-black text-[11px]">
        PDF
      </span>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Share via</p>
        <p className="text-xs font-bold text-gray-900">WhatsApp · Email</p>
      </div>
    </motion.div>
  </motion.div>
);

const Hero = () => {
  return (
    <section className="relative px-6 pt-28 pb-20 md:pt-40 md:pb-24 overflow-hidden bg-white">
      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* ── Left: Text content ── */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-start text-left"
          >
            {/* Rating Badge */}
            <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-100/80">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className={i < 5 ? "fill-orange-400 text-orange-400" : "text-orange-200"}
                  />
                ))}
              </div>
              <span className="text-[12px] font-bold text-gray-700 leading-none">
                Rated 4.9 · 600+ businesses
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-[56px] font-black tracking-tight-titles text-black leading-[1.05] mb-6">
              Billing Made Simple <br />
              <span className="text-gradient">Business</span> Made Smarter
            </h1>

            {/* Subtitle */}
            <p className="text-base md:text-lg text-gray-500 max-w-md mb-8 leading-relaxed font-normal">
              Generate GST-compliant invoices in seconds. Auto-calculate CGST, SGST &amp; IGST, export GSTR-1, and share via WhatsApp — all from one place.
            </p>

            {/* CTA Group */}
            <div className="flex items-center gap-3 mb-3">
              <a
                href={`${import.meta.env.VITE_APP_URL}/`}
                className="h-12 px-8 rounded-xl bg-[#111111] text-white font-semibold text-sm flex items-center gap-2 hover:bg-black transition-all active:scale-95 shadow-xl shadow-black/10"
              >
                <ArrowUpRight size={16} />
                Try free
              </a>
              <a
                href="#pricing"
                className="h-12 px-8 rounded-xl bg-white border border-gray-200 text-gray-800 font-semibold text-sm hover:bg-gray-50 flex items-center gap-2 transition-all active:scale-95"
              >
                See pricing
              </a>
            </div>
            <p className="cursive text-base font-medium text-gray-400 pl-1">No card required</p>
          </motion.div>

          {/* ── Right: Invoice Preview ── */}
          <div className="flex items-center justify-center lg:justify-end">
            <InvoicePreview />
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;


