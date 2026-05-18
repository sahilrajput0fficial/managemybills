import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Testimonial from './components/Testimonial';
import BentoFeatures from './components/BentoFeatures';
import WhoIsThisFor from './components/WhoIsThisFor';
import CTA from './components/CTA';
import Footer from './components/Footer';
import { Stats } from "./components/Stats";
import { FAQ } from "./components/FAQ";
import { Pricing } from "./components/Pricing";


function App() {
  return (
    
      <div className="min-h-screen bg-bg-stone scroll-smooth">
        <Header />
        <main>
          <Hero />
          
          <Marquee />
          <Testimonial />
          <BentoFeatures />
          <WhoIsThisFor />
          <Stats />
          <Pricing />
          <FAQ />
          
          <CTA />
        </main>
        <Footer />
      </div>
  );
}

export default App;
