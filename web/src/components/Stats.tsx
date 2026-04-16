import React from "react";
import { motion } from "framer-motion";
import { Layers, MessageSquare, Timer, CalendarRange } from "lucide-react";
import { cn } from "../lib/utils";

const stats = [
  {
    id: 1,
    label: "invoices generated",
    value: "5M+",
    icon: Layers,
    color: "bg-purple-100/60 text-purple-600",
  },
  {
    id: 2,
    label: "faster than manual",
    value: "3.1x",
    icon: MessageSquare,
    color: "bg-indigo-100/60 text-indigo-600",
  },
  {
    id: 3,
    label: "saved per filing",
    value: "2.5hrs",
    icon: Timer,
    color: "bg-fuchsia-100/60 text-fuchsia-600",
  },
  {
    id: 4,
    label: "businesses onboarded",
    value: "12k",
    icon: CalendarRange,
    color: "bg-violet-100/60 text-violet-600",
  },
];

export const Stats = () => {
  return (
    <section className="w-full py-16 md:py-24 bg-[#f8f8f8] relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
                ease: [0.21, 0.47, 0.32, 0.98],
              }}
              className="flex flex-col items-center text-center group"
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-2xl mb-5 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-sm",
                  stat.color
                )}
              >
                <stat.icon size={22} strokeWidth={2} />
              </div>

              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 + index * 0.1, type: "spring" }}
                className="text-3xl md:text-4xl font-black tracking-tight text-gray-950 mb-1.5"
              >
                {stat.value}
              </motion.span>

              <span className="text-xs md:text-sm font-medium text-gray-500 uppercase tracking-wide">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
