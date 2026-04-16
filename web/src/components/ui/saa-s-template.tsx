import React from "react";
import { ArrowRight, Menu, X, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Stats } from "../Stats";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Inline Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "ghost" | "gradient";
  size?: "default" | "sm" | "lg";
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "default", size = "default", className = "", children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95";
    
    const variants = {
      default: "bg-[#111111] text-white hover:bg-black/90",
      secondary: "bg-white border border-gray-200 text-black hover:bg-gray-50",
      ghost: "hover:bg-gray-100/50 text-gray-600 hover:text-black",
      gradient: "bg-gradient-brand text-white hover:opacity-90 shadow-lg shadow-pink-500/20"
    };
    
    const sizes = {
      default: "h-11 px-6 text-sm",
      sm: "h-9 px-4 text-xs",
      lg: "h-14 px-10 text-base"
    };
    
    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

// Navigation Component
const Navigation = React.memo(() => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="fixed top-0 w-full z-50 border-b border-gray-200/50 bg-white/80 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-xl font-bold tracking-tight text-black flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand"></div>
            Biller
          </div>
          
          <div className="hidden md:flex items-center justify-center gap-8 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <a href="#getting-started" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">
              Features
            </a>
            <a href="#components" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">
              Pricing
            </a>
            <a href="#documentation" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">
              Compliance
            </a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Button type="button" variant="ghost" size="sm">
              Sign in
            </Button>
            <Button type="button" variant="default" size="sm" className="px-6">
              Get Started
            </Button>
          </div>

          <button
            type="button"
            className="md:hidden text-black"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-white border-t border-gray-100 shadow-xl"
        >
          <div className="px-6 py-8 flex flex-col gap-6">
            <a href="#features" className="text-lg font-medium text-gray-600">Features</a>
            <a href="#pricing" className="text-lg font-medium text-gray-600">Pricing</a>
            <a href="#compliance" className="text-lg font-medium text-gray-600">Compliance</a>
            <div className="flex flex-col gap-3 pt-6 border-t border-gray-100">
              <Button type="button" variant="secondary" size="lg">Sign in</Button>
              <Button type="button" variant="default" size="lg">Get Started</Button>
            </div>
          </div>
        </motion.div>
      )}
    </header>
  );
});

Navigation.displayName = "Navigation";

// Hero Component
const Hero = React.memo(() => {
  return (
    <section className="relative flex flex-col items-center justify-start px-6 pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-bg-stone">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center text-center relative z-10"
      >
        <aside className="mb-8 inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full border border-pink-200 bg-white shadow-sm hover:shadow-md transition-all cursor-pointer group">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-pink">
            New
          </span>
          <div className="w-[1px] h-3 bg-gray-200"></div>
          <span className="text-xs font-medium text-gray-600 group-hover:text-black transition-colors flex items-center gap-1">
            v4.0 Template is live
            <ChevronRight size={14} />
          </span>
        </aside>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight-titles text-black max-w-4xl px-4 leading-[1.05] mb-8">
          Give your big idea <br />the website it <span className="text-gradient">deserves</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-500 max-w-2xl px-6 mb-12 leading-relaxed">
          Craft high-converting landing pages with our modern kit. <br className="hidden md:block" />
          Ready-to-use components built with React, Shadcn/ui and Tailwind.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-20">
          <Button variant="default" size="lg" className="rounded-xl min-w-[200px]">
            Get Started
            <ArrowRight size={18} />
          </Button>
          <Button variant="secondary" size="lg" className="rounded-xl min-w-[200px]">
            Try Free
          </Button>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="w-full max-w-6xl relative"
        >
          {/* Background Glow */}
          <div className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[80%] h-[80%] bg-gradient-brand opacity-[0.08] blur-[120px] rounded-full pointer-events-none"></div>
          
          <div className="relative z-10 p-2 bg-white rounded-[2rem] shadow-2xl border border-gray-100">
            <div className="rounded-[1.5rem] overflow-hidden border border-gray-100">
              <img
                src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2426"
                alt="Modern Dashboard Interface"
                className="w-full h-auto brightness-[1.02]"
                loading="eager"
              />
            </div>
          </div>
          
          {/* Floating Element 1 - Stats */}
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-12 top-1/4 hidden lg:block p-4 bg-white rounded-2xl shadow-xl border border-gray-100 z-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center text-accent-pink">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 12-4-4-4 4 4 4z"/><path d="M22 12H12"/><path d="M2 12h10"/><path d="m10 16-4-4 4-4-4 4z"/></svg>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Growth</p>
                <p className="text-lg font-bold text-black">+148%</p>
              </div>
            </div>
          </motion.div>

          {/* Floating Element 2 - Users */}
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -right-12 bottom-1/4 hidden lg:block p-4 bg-white rounded-2xl shadow-xl border border-gray-100 z-20"
          >
            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold text-black">Active Users</p>
              <div className="flex -space-x-2">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200">
                    <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" className="rounded-full" />
                  </div>
                ))}
                <div className="w-8 h-8 rounded-full border-2 border-white bg-bg-stone flex items-center justify-center text-[10px] font-bold">+12</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
});

Hero.displayName = "Hero";


// Main Component
export default function Component() {
  return (
    <main className="min-h-screen bg-bg-stone selection:bg-accent-purple selection:text-white">
      <Navigation />
      <Hero />
      <Stats />
    </main>
  );
}
