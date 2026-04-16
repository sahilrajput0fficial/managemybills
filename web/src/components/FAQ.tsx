import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    id: 1,
    question: "What is GST and who needs to file it?",
    answer:
      "GST (Goods and Services Tax) is a unified indirect tax levied on the supply of goods and services across India. Any business with an annual turnover exceeding ₹40 lakhs (₹20 lakhs for service providers) is required to register and file GST returns regularly.",
  },
  {
    id: 2,
    question: "How does GST Biller help me create invoices?",
    answer:
      "GST Biller lets you generate GST-compliant invoices in seconds. Simply add your business details, your client's GSTIN, add line items with HSN/SAC codes, and the app automatically calculates CGST, SGST, and IGST based on the transaction type — intra-state or inter-state.",
  },
  {
    id: 3,
    question: "Can I download or share invoices as PDFs?",
    answer:
      "Yes! Every invoice you create can be downloaded as a professional, GST-compliant PDF. You can also share it directly with your clients via WhatsApp, email, or any other channel right from within the app.",
  },
  {
    id: 4,
    question: "Is my data secure on GST Biller?",
    answer:
      "Absolutely. GST Biller uses industry-standard encryption (AES-256 at rest, TLS in transit) to protect all your business data. Your invoices and client information are stored securely on our servers and are never shared with third parties.",
  },
  {
    id: 5,
    question: "Can I upgrade or downgrade my plan anytime?",
    answer:
      "Yes, you have full flexibility to upgrade, downgrade, or cancel your plan at any time from your account settings. Changes take effect at the start of your next billing cycle, and we offer a pro-rated refund for any unused time on paid plans.",
  },
];

const FAQItem = ({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) => {
  return (
    <div className="border-b border-gray-200/80 last:border-none">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 py-5 text-left group"
        aria-expanded={isOpen}
      >
        <span className="flex-shrink-0 w-5 h-5 text-gray-400 group-hover:text-gray-700 transition-colors">
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="block"
          >
            <ChevronDown size={18} />
          </motion.span>
        </span>
        <span className={`text-base font-medium transition-colors ${isOpen ? "text-gray-900" : "text-gray-700 group-hover:text-gray-900"}`}>
          {item.question}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="overflow-hidden"
          >
            <p className="pb-5 pl-9 text-sm md:text-base text-gray-500 leading-relaxed">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const FAQ = () => {
  const [openId, setOpenId] = useState<number | null>(null);

  const handleToggle = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="w-full py-12 md:py-20 bg-[#f8f8f8]">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col md:flex-row gap-16 md:gap-24">
          {/* Left — Label */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:w-56 flex-shrink-0"
          >
            <span className="text-[11px] font-black uppercase tracking-[0.3em] mb-4 text-gradient block">
              Frequently Asked
            </span>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Quick answers</h2>
            <p className="text-sm text-gray-500 leading-relaxed">
              The essentials, in under a minute.
            </p>
          </motion.div>

          {/* Right — Accordion */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex-1"
          >
            {faqs.map((faq) => (
              <FAQItem
                key={faq.id}
                item={faq}
                isOpen={openId === faq.id}
                onToggle={() => handleToggle(faq.id)}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
