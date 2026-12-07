import { GalleryHeader } from "@/components/ui/GalleryHeader";
import { GalleryLoader } from "@/components/ui/GalleryLoader";
import { MobileNavBar } from "@/components/ui/MobileNavBar";
import { HeroSection } from "@/components/sections/HeroSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { StorySection } from "@/components/sections/StorySection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ProjectPanel } from "@/components/ui/ProjectPanel";

export default function HomePage() {
  return (
    <>
      <GalleryLoader />
      <GalleryHeader />
      <main id="main-content" tabIndex={-1}>
        <div data-3d-runway>
          <HeroSection />
          <JourneySection />
        </div>
        <div className="relative z-20 bg-gradient-to-b from-transparent via-[var(--bg-ink)]/75 to-transparent">
          <StorySection />
          <SkillsSection />
          <ProcessSection />
        </div>
        {/* No backdrop here: the particle finale forms behind the contact heading */}
        <div className="relative z-20">
          <ContactSection />
        </div>
      </main>
      <ProjectPanel />
      <MobileNavBar />
    </>
  );
}
