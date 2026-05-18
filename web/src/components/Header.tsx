import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Link2 } from 'lucide-react';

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
    { name: 'Freelancer', href: '#' },
    { name: 'Agency', href: '#' },
    { name: 'Pricing', href: '#' },
    { name: 'Blog', href: '#' },
    { name: 'Guides', href: '#' },
  ];

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 md:px-6">
      <div className={`mx-auto max-w-6xl transition-all duration-300`}>
        <div
          className={`flex items-center justify-between px-6 py-3 transition-all duration-300 bg-white rounded-full ${
            isScrolled ? 'shadow-md border border-gray-100' : 'shadow-sm border border-transparent'
          }`}
        >
          {/* Logo and Nav Links Group */}
          <div className="flex items-center gap-10">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-gray-900 cursor-pointer hover:opacity-90 transition-opacity">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-brand text-white shadow-sm shadow-violet-500/10">
                <div className="-rotate-45 flex items-center justify-center">
                  <Link2 className="w-4 h-4" strokeWidth={3} />
                </div>
              </div>
              <span className="tracking-tight font-black text-gray-900 text-[19px]">ManageMyBills</span>
            </a>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-[15px] font-medium text-gray-600 hover:text-violet-600 transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </nav>
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-5">
            <a href={`${import.meta.env.VITE_APP_URL || ''}/login`} className="text-[15px] font-medium text-gray-700 hover:text-black transition-colors">
              Log in
            </a>
            <a
              href={`${import.meta.env.VITE_APP_URL || ''}/signup`}
              className="px-6 py-2.5 rounded-full bg-[#0f172a] text-white text-[15px] font-medium hover:bg-black transition-all active:scale-95"
            >
              Sign up for free
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 text-black"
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
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-[calc(100%+0.5rem)] left-4 right-4 bg-white rounded-2xl border border-gray-100 shadow-xl lg:hidden overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-lg font-medium text-gray-800 active:text-black"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <div className="flex flex-col gap-3 pt-4 border-t border-gray-100 mt-2">
                <a
                  href={`${import.meta.env.VITE_APP_URL || ''}/login`}
                  className="w-full py-3.5 text-center font-medium text-gray-800 bg-gray-50 rounded-full"
                >
                  Log in
                </a>
                <a
                  href={`${import.meta.env.VITE_APP_URL || ''}/signup`}
                  className="w-full py-3.5 text-center font-medium text-white bg-[#0f172a] rounded-full shadow-md"
                >
                  Sign up for free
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
