import { ProjectList } from "@/components/home/project-list";
import { otherProjects } from "@/content/profile";

export function ProjectsSection() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="pt-24 md:pt-40 print:py-4">
      <div className="shell">
        <h2 id="projects-heading" className="section-title">
          Other projects
        </h2>
        <ProjectList projects={otherProjects} />
      </div>
    </section>
  );
}
