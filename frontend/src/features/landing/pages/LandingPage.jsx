import React, { useEffect } from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import BentoFeatures from '../components/BentoFeatures';
import Marquee from '../components/Marquee';
import CTA from '../components/CTA';
import Footer from '../components/Footer';

const LandingPage = () => {
  // Smooth scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 font-display selection:bg-primary/20 selection:text-primary">
      <Header />
      <main>
        <Hero />
        <Marquee />
        <BentoFeatures />
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
