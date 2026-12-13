import Header from '../components/Header';
import NextStageSection from '../components/landing/NextStageSection';
import Hero from '../components/Hero';
import ChallengesSection from '../components/landing/ChallengesSection';
import CareerPaths from '../components/landing/CareerPaths';
import VocationalFlow from '../components/landing/VocationalFlow';
import SkillGraphSection from '../components/landing/SkillGraphSection';
import ProjectOverview from '../components/landing/ProjectOverview';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';

function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-aura-surface text-aura-ink">
      <Header />
      <main>
        <Hero />
        <ChallengesSection />
        <NextStageSection />
        <CareerPaths />
        <VocationalFlow />
        <SkillGraphSection />
        <ProjectOverview />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;
