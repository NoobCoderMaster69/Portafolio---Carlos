import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import AnimatedGrid from './components/AnimatedGrid';
import Home from './sections/Home';
import Portfolio from './sections/Portfolio';
import About from './sections/About';
import Contact from './sections/Contact';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    // Refresh ScrollTrigger after mount
    ScrollTrigger.refresh();
    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="noise-overlay">
      <Navbar />
      <main>
        <Home />
        <Portfolio />
        <div className="lower-grid-zone">
          <AnimatedGrid fade="both" />
          <About />
          <Contact />
        </div>
      </main>
      <Footer />
    </div>
  );
}
