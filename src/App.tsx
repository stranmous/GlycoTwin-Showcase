import { MotionConfig } from 'motion/react';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { SimulatorProvider } from './components/phone/SimulatorContext';
import { ArchitectureSection } from './components/sections/ArchitectureSection';
import { CapabilitiesSection } from './components/sections/CapabilitiesSection';
import { HeroSection } from './components/sections/HeroSection';
import { MLEvidenceSection } from './components/sections/MLEvidenceSection';
import { TeamSection } from './components/sections/TeamSection';
import { VideoTheaterSection } from './components/sections/VideoTheaterSection';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SimulatorProvider>
        <div className="min-h-screen bg-[#eae4da] text-[#1b1917]">
          <Navbar />
          <main id="main-content" tabIndex={-1}>
            <HeroSection />
            <VideoTheaterSection />
            <TeamSection />
            <CapabilitiesSection />
            <MLEvidenceSection />
            <ArchitectureSection />
          </main>
          <Footer />
        </div>
      </SimulatorProvider>
    </MotionConfig>
  );
}

export default App;
