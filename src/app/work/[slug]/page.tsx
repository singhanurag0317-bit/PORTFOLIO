import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, Container, Monogram, TextLink } from "@/components/ui";
import { publishedProjects, type Screenshot } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";
import { profile } from "@/content/profile";

type Props = { params: Promise<{ slug: string }> };
const projects = publishedProjects();
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function lookup({ params }: Props) {
  const { slug } = await params;
  return projects.find(project => project.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const project = await lookup(props);
  return pageMetadata(project.title + " — " + profile.name, project.summary, `/work/${project.slug}`);
}

function ProjectFigure({ image, first = false }: { image: Screenshot; first?: boolean }) {
  return (
    <figure className="case-figure">
      <a className="case-image" href={image.src}>
        <Image src={image.src} width={image.width} height={image.height} alt={image.alt}
          preload={first} sizes="(max-width: 740px) min(88vw, 496px), (max-width: 996px) 90vw, 896px" />
      </a>
      <figcaption>{image.caption}</figcaption>
    </figure>
  );
}

export default async function CaseStudy(props: Props) {
  const project = await lookup(props);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <Container>
      <header>
        <Link href="/" aria-label="Anurag Singh home"><Monogram /></Link>
        <Link href="/#work">All work</Link>
      </header>
      <main className="case" id="content" tabIndex={-1}>
        <h1>{project.title}</h1>
        <p className="case-lead">{project.contribution}</p>
        <p className="text-accent">{project.stack.join(" · ")}</p>
        <div className="flex flex-wrap gap-x-8 mt-5">
          <TextLink href={project.repository}>View code</TextLink>
          {project.website && <TextLink href={project.website}>{project.siteLabel ?? "Visit site"}</TextLink>}
        </div>
        <p className="text-muted">{project.access}</p>
        {project.screenshots[0] && <ProjectFigure image={project.screenshots[0]} first />}
        <section className="case-row">
          <h2>How it works</h2>
          <p>{project.workflow}</p>
        </section>
        {project.screenshots.slice(1).map(image => <ProjectFigure key={image.src} image={image} />)}
        {[
          ["Design decision", project.decision],
          ["Verification and limits", project.verification],
        ].map(([title, description]) =>
          <section className="case-row" key={title}>
            <h2>{title}</h2>
            <p>{description}</p>
          </section>
        )}
        <TextLink href={project.repository + project.evidence}>Explore the implementation</TextLink>
      </main>
      <footer className="flex flex-wrap justify-between gap-4">
        <Link className="work-link" href="/#work">All work</Link>
        <Link className="work-link" href={`/work/${next.slug}`}>Next · {next.title} <Arrow /></Link>
      </footer>
    </Container>
  );
}
