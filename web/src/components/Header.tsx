import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight } from 'lucide-react';
import { redirect, useNavigate } from 'react-router-dom';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'Documentation', href: '#docs' },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'py-4' : ''
        }`}
    >
      <div className={` mx-auto  transition-all duration-300 ${!isScrolled ? 'max-w-full px-0' : 'max-w-7xl px-6'}`}>
        <div
          className={`flex items-center justify-between px-6 py-3  border transition-all duration-300 bg-white/80 backdrop-blur-md border-gray-200 ${isScrolled ? 'shadow-md rounded-2xl ' : 'shadow-sm '
            }`}
        >
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-black cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center text-white text-xs">GB</div>
            <span>Biller</span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <a href={`${import.meta.env.VITE_APP_URL}/`} className="px-5 py-2 text-sm font-medium text-gray-600 hover:text-black transition-colors">
              Sign in
            </a>
            <a
              href={`${import.meta.env.VITE_APP_URL}/`}
              className="px-6 py-2.5 rounded-xl bg-black text-white text-sm font-semibold hover:bg-black/90 transition-all active:scale-95 shadow-lg shadow-black/10"
            >
              Get Started
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-black"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-white border-t border-gray-100 shadow-2xl md:hidden"
          >
            <div className="px-6 py-8 flex flex-col gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-lg font-medium text-gray-600 active:text-black"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <div className="flex flex-col gap-3 pt-6 border-t border-gray-100">
                <a
                  href={`${import.meta.env.VITE_APP_URL}/`}
                  className="w-full py-4 text-center font-bold text-gray-600 bg-gray-50 rounded-xl"
                >
                  Sign in
                </a>
                <a
                  href={`${import.meta.env.VITE_APP_URL}/`}
                  className="w-full py-4 text-center font-bold text-white bg-black rounded-xl shadow-lg"
                >
                  Get Started
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
