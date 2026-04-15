import React from 'react';
import { Mail, Globe, MapPin } from 'lucide-react';
import { GitHubLogoIcon as Github, LinkedInLogoIcon as Linkedin, TwitterLogoIcon as Twitter } from '@radix-ui/react-icons';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const links = {
    Platform: ['Features', 'API Reference', 'Security', 'Compliance'],
    Company: ['About', 'Careers', 'Blog', 'Contact'],
    Legal: ['Privacy', 'Terms', 'Security'],
  };

  return (
    <footer className="bg-white pt-24 pb-12 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-12 mb-20">
          {/* Brand Info */}
          <div className="col-span-2 lg:col-span-6 pr-0 lg:pr-24">
            <div className="flex items-center gap-2 text-xl font-bold tracking-tight text-black mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center text-white text-xs text-[10px]">GB</div>
              <span>Biller</span>
            </div>
            <p className="text-gray-500 max-w-sm mb-8 font-medium leading-relaxed">
              The intelligent architectural ledger for modern businesses. <br />
              Precision billing for high-velocity teams.
            </p>
            <div className="flex gap-4">
              {[Twitter, Github, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-black hover:text-white transition-all active:scale-95">
                  <Icon width={20} height={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title} className="col-span-1 lg:col-span-2">
              <h4 className="text-sm font-bold text-black uppercase tracking-wider mb-6">{title}</h4>
              <ul className="space-y-4">
                {items.map(item => (
                  <li key={item}>
                    <a href="#" className="text-gray-500 hover:text-black transition-colors font-medium text-sm">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Strip */}
        <div className="pt-12 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            © {currentYear} The GST Biller Inc.
          </p>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              API Status: Operational
            </div>
            <p className="text-xs font-medium text-gray-400">
              Made with Precision.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
