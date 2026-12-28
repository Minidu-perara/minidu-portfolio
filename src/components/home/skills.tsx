import { SkillsWall } from "@/components/home/skills-wall";
import { skills } from "@/content/profile";

export function SkillsSection() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="pt-24 md:pt-40 print:py-4">
      <div className="shell">
        <h2 id="skills-heading" className="section-title">
          Skills
        </h2>
        <SkillsWall skills={skills} />
      </div>
    </section>
  );
}
