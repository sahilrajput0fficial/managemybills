import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import BentoFeatures from './components/BentoFeatures';
import CTA from './components/CTA';
import Footer from './components/Footer';
import { Stats } from "./components/Stats";
import { FAQ } from "./components/FAQ";
import { Pricing } from "./components/Pricing";
import ClickSpark from './components/ui/ClickSpark';


function App() {
  return (
    <ClickSpark
      sparkColor='var(--color-accent)'
      sparkSize={10}
      sparkRadius={15}
      sparkCount={8}
      duration={400}
    >
      <div className="min-h-screen bg-bg-stone scroll-smooth">
        <Header />
        <main>
          <Hero />
          
          <Marquee />
          <BentoFeatures />
          <Stats />
          <Pricing />
          <FAQ />
          
          <CTA />
        </main>
        <Footer />
      </div>
    </ClickSpark>
  );
}

export default App;
