import { ContactSection } from "@/components/home/contact";
import { EducationSection } from "@/components/home/education";
import { ExperienceSection } from "@/components/home/experience";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { ProjectsSection } from "@/components/home/projects";
import { SelectedWork } from "@/components/home/selected-work";
import { SkillsSection } from "@/components/home/skills";
import { SiteFooter } from "@/components/site-footer";
import { SiteGradient } from "@/components/ui/gradient-field";

// A Writing section (components/home/writing.tsx, latest Substack posts) is
// built but not shown. To switch it on, render <WritingSection /> before
// <ContactSection /> and add { id: "writing", label: "Writing" } to navItems
// in src/content/profile.ts.
export default function HomePage() {
  return (
    <>
      <main id="main">
        <Hero background={<SiteGradient />} />
        <Intro />
        <SelectedWork />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <EducationSection />
        <ContactSection background={<SiteGradient />} />
      </main>
      <SiteFooter />
    </>
  );
}
