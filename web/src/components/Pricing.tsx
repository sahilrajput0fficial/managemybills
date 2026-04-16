import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, HelpCircle, ArrowUpRight, Sparkles } from "lucide-react";

interface Feature {
  text: string;
}

interface Plan {
  id: string;
  name: string;
  tagline: string;
  price: string;
  period: string;
  description: string;
  featuresHeader: string;
  features: Feature[];
  cta: string;
  footnote?: string;
  lifted?: boolean;
  badge?: string;
}

const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For freelancers & individuals",
    price: "₹0",
    period: "/ MONTH",
    description: "Everything you need to start billing GST-compliant invoices right away.",
    featuresHeader: "KEY FEATURES",
    features: [
      { text: "Up to 50 invoices / month" },
      { text: "PDF invoice download" },
      { text: "Auto CGST / SGST / IGST" },
      { text: "GSTR-1 ready exports" },
      { text: "Client & item management" },
      { text: "Basic analytics dashboard" },
      { text: "Email support" },
    ],
    cta: "Get started free",
    lifted: true,
    badge: "Most popular",
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For growing businesses",
    price: "₹499",
    period: "/ MONTH",
    description: "Built for teams that need unlimited billing power and advanced compliance.",
    featuresHeader: "EVERYTHING IN STARTER +",
    features: [
      { text: "Unlimited invoices" },
      { text: "Bulk invoice operations" },
      { text: "GSTR-3B ready exports" },
      { text: "WhatsApp & email sharing" },
      { text: "Recurring invoices" },
      { text: "Team collaboration" },
      { text: "Priority support" },
      { text: "Custom business branding" },
    ],
    cta: "Start free trial",
    footnote: "14-day free trial included",
  },
];

const testimonial = {
  quote: "We cleared our GST backlog in one afternoon. It would have taken our accountant two days.",
  author: "Arjun Mehta",
  title: "Founder at BuildFast",
  avatarUrl: "https://i.pravatar.cc/80?img=12",
};

const FeatureRow = ({ text }: { text: string }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-none">
    <div className="flex items-center gap-3">
      <span className="flex-shrink-0 flex items-center justify-center">
        <Check size={13} className="text-violet-500" strokeWidth={2.5} />
      </span>
      <span className="text-sm text-gray-700">{text}</span>
    </div>
    <button className="text-gray-300 hover:text-gray-500 transition-colors ml-2 flex-shrink-0" title="Learn more">
      <HelpCircle size={15} />
    </button>
  </div>
);

const PlanCard = ({ plan, index }: { plan: Plan; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: plan.lifted ? -16 : 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: 0.1 + index * 0.12 }}
    className={[
      "bg-white rounded-2xl border p-7 flex flex-col relative",
      plan.lifted
        ? "border-violet-200 shadow-[0_8px_40px_-8px_rgba(139,92,246,0.25)] lg:-translate-y-4"
        : "border-gray-100 shadow-[0_2px_24px_-4px_rgba(0,0,0,0.08)]",
    ].join(" ")}
  >
    {/* Popular badge */}
    {plan.badge && (
      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-600 text-white text-[11px] font-bold rounded-full shadow-lg shadow-violet-500/20">
          <Sparkles size={11} />
          {plan.badge}
        </span>
      </div>
    )}

    {/* Header */}
    <div className="mb-5 mt-2">
      <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
      <p className="text-sm text-gray-400 mt-0.5">{plan.tagline}</p>
    </div>

    {/* Price */}
    <div className="flex items-end gap-2 mb-4">
      <span className="text-5xl font-bold text-gradient leading-none">
        {plan.price}
      </span>
      <span className="text-xs font-semibold text-gray-400 pb-1 tracking-wider">{plan.period}</span>
    </div>

    <p className="text-sm text-gray-500 mb-6 leading-relaxed">{plan.description}</p>

    {/* Features */}
    <div className="mb-6 flex-1">
      <p className="text-[10px] font-black tracking-[0.25em] text-gray-400 uppercase mb-1">
        {plan.featuresHeader}
      </p>
      <div>
        {plan.features.map((f) => (
          <FeatureRow key={f.text} text={f.text} />
        ))}
      </div>
    </div>

    {/* CTA */}
    <a 
      href={`${import.meta.env.VITE_APP_URL}/`}
      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gray-950 text-white text-sm font-semibold hover:bg-gray-800 active:scale-[0.98] transition-all duration-200"
    >
      <ArrowUpRight size={15} />
      {plan.cta}
    </a>

    {plan.footnote && (
      <p className="text-center text-xs text-gray-400 mt-3">{plan.footnote}</p>
    )}
  </motion.div>
);

export const Pricing = () => {
  return (
    <section id="pricing" className="w-full py-16 md:py-28 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* ── Left column ── */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:w-72 flex-shrink-0 flex flex-col"
          >
            {/* Label */}
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-[11px] font-black uppercase tracking-[0.3em] mb-6 text-gradient"
            >
              Plans &amp; Pricing
            </motion.span>

            {/* Heading */}
            <h2 className="text-3xl md:text-4xl font-black text-gray-950 leading-tight tracking-tight mb-8">
              Start small,<br />scale when it<br />works
            </h2>

            {/* Spacer pushes testimonial to bottom on large screens */}
            <div className="flex-1" />

            {/* Testimonial */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              <p className="text-xl font-semibold text-gray-800 leading-snug mb-5">
                "{testimonial.quote}"
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={testimonial.avatarUrl}
                  alt={testimonial.author}
                  className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{testimonial.author}</p>
                  <p className="text-xs text-gray-400">{testimonial.title}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right column — cards ── */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-5 items-start pt-4">
            {plans.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
