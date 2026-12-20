import Link from "next/link";
import Image from "next/image";
import { flagship, teaser, supportingProjects, type SupportingProject, type FeaturedProject } from "@/content/projects";
import { Arrow } from "./ui";

// These match the alternating seven- and five-column spans in .work-grid.
const mobile = "(max-width: 564px) 88vw, (max-width: 740px) 496px";
const coverSizes = {
  featured: "(max-width: 1440px) 90vw, 1296px",
  wide: mobile + ", (max-width: 1440px) 51.4vw, 740px",
  narrow: mobile + ", (max-width: 1440px) 36vw, 518px",
};

function WorkLink({ project, sizes }: { project: SupportingProject | FeaturedProject; sizes: string }) {
  const cover = project.placement === "supporting" ? project.cover : project.screenshots[0]?.src;
  return (
    <Link prefetch={false} className="work-item" href={`/work/${project.slug}`}>
      {cover && <div className="work-cover">
        <Image src={cover} fill alt="" sizes={sizes} />
      </div>}
      <h3>{project.title}<span className="sr-only"> case study</span> <Arrow /></h3>
      {project.placement === "supporting" && (
        <div className="work-meta">
          <span>{project.highlights.join(" · ")}</span>
          <span>{project.availability}</span>
        </div>
      )}
      <p>{project.summary}</p>
    </Link>
  );
}

export function WorkGrid() {
  return (
    <>
      {flagship.status === "ready" ? <WorkLink project={flagship.project} sizes={coverSizes.featured} /> :
        <div className="flagship-teaser">
          <Image src={teaser.image} alt="" fill loading="eager" fetchPriority="high" sizes={coverSizes.featured} />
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
