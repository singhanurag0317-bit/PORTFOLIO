import { ProjectCard } from "./project-card";
import { HomeImage } from "./home-image";
import { flagship, teaser, supportingProjects, type SupportingProject, type FeaturedProject } from "@/content/projects";
import { Arrow } from "./ui";

// These match the alternating seven- and five-column spans in .work-grid.
const mobile = "(max-width: 564px) 88vw, (max-width: 740px) 496px";
const coverSizes = {
  featured: mobile + ", (max-width: 1440px) 90vw, 1296px",
  wide: mobile + ", (max-width: 1440px) 51.4vw, 740px",
  narrow: mobile + ", (max-width: 1440px) 36vw, 518px",
};

function WorkLink({ project, sizes }: { project: SupportingProject | FeaturedProject; sizes: string }) {
  const cover = project.placement === "supporting" ? project.cover : project.screenshots[0]?.src;
  return (
    <ProjectCard slug={project.slug} title={project.title} sizes={sizes}
      cover={cover && <HomeImage src={cover} sizes={sizes} />}
      preview={project.placement === "supporting" ? project.screenshots[0] : undefined}>
      <h3>{project.title}<span className="sr-only"> case study</span> <Arrow /></h3>
      {project.placement === "supporting" && (
        <div className="work-meta">
          <span>{project.highlights.join(" · ")}</span>
          <span>{project.availability}</span>
        </div>
      )}
      <p>{project.summary}</p>
      {project.placement === "supporting" &&
        <p className="engineering-note">{project.engineering}</p>}
    </ProjectCard>
  );
}

export function WorkGrid() {
  return (
    <>
      {flagship.status === "ready" ? <WorkLink project={flagship.project} sizes={coverSizes.featured} /> :
        <div className="flagship-teaser">
          <HomeImage src={teaser.image} priority sizes={coverSizes.featured} />
          <p>{teaser.message}</p>
        </div>}
      <div className="work-grid">
        {supportingProjects.map((project, index) => (
          <WorkLink key={project.slug} project={project}
            sizes={index % 4 === 0 || index % 4 === 3 ? coverSizes.wide : coverSizes.narrow} />
        ))}
      </div>
    </>
  );
}
