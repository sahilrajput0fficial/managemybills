import React from 'react';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const sections = [
    {
      title: 'Product',
      links: ['Features', 'GST Compliance', 'Security', 'Integrations', 'Pricing'],
    },
    {
      title: 'Resources',
      links: ['Documentation', 'API Reference', 'Help Center', 'Community', 'Status'],
    },
    {
      title: 'Legal',
      links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Security Audit'],
    },
  ];

  return (
    <footer className="bg-slate-50 dark:bg-slate-950 pt-24 pb-12 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-sm italic">M</span>
              </div>
              <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                ManageMyBills
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm font-medium leading-relaxed italic">
              "The premium architectural ledger for enterprise financial management and global GST compliance."
            </p>
            <div className="flex gap-4">
              {[Twitter, Github, Linkedin, Mail].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary transition-all"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-[10px] mb-6">
                {section.title}
              </h4>
              <ul className="flex flex-col gap-4">
                {section.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            © {currentYear} ManageMyBills. All rights reserved. Built for scale.
          </p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
              <div className="w-2 h-2 rounded-full bg-green-500" /> System Online
            </span>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              ISO 27001 Certified
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
