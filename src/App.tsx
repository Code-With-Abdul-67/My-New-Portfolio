import AboutManifestoSection from '@/components/about/AboutManifestoSection'
import KineticScrollBand from '@/components/bits/KineticScrollBand'
import CapabilitiesPatchbaySection from '@/components/capabilities/CapabilitiesPatchbaySection'
import Preloader from '@/components/chrome/Preloader'
import ViewportSync from '@/components/chrome/ViewportSync'
import ContactStudioSection from '@/components/contact/ContactStudioSection'
import CraftKeycapSection from '@/components/craft/CraftKeycapSection'
import ExperienceSection from '@/components/experience/ExperienceSection'
import FooterSection from '@/components/footer/FooterSection'
import HeroSection from '@/components/hero/HeroSection'
import InteractiveLabSection from '@/components/lab/InteractiveLabSection'
import CommandPalette from '@/components/nav/CommandPalette'
import StudioNav from '@/components/nav/StudioNav'
import { PrecisionCursor } from '@/components/PrecisionCursor'
import EngineeringPlaybookSection from '@/components/process/EngineeringPlaybookSection'
import BenchSetupSection from '@/components/setup/BenchSetupSection'
import SmoothScroll from '@/components/SmoothScroll'
import TelemetryWallSection from '@/components/telemetry/TelemetryWallSection'
import LeadDialog from '@/components/work/LeadDialog'
import WorkExhibitionSection from '@/components/work/WorkExhibitionSection'

export default function App() {
  return (
    <SmoothScroll>
      <ViewportSync />
      <div aria-hidden="true" className="page-grain" />
      <Preloader />
      <PrecisionCursor />
      <StudioNav />
      <CommandPalette />

      <main>
        <HeroSection />
        <KineticScrollBand />
        <AboutManifestoSection />
        <WorkExhibitionSection />
        <CapabilitiesPatchbaySection />
        <EngineeringPlaybookSection />
        <InteractiveLabSection />
        <CraftKeycapSection />
        <ExperienceSection />
        <BenchSetupSection />
        <TelemetryWallSection />
        <ContactStudioSection />
        <FooterSection />
        <LeadDialog />
      </main>
    </SmoothScroll>
  )
}
