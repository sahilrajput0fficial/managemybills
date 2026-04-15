import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import BentoFeatures from './components/BentoFeatures';
import CTA from './components/CTA';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-bg-stone scroll-smooth">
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
}

export default App;
