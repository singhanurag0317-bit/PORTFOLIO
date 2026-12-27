import { QuickNavigation } from "@/components/quick-navigation";
import { ViewTransition } from "react";
import { BuildViews } from "@/components/build-views";
import { readFileSync } from "node:fs";
import { Walkthrough } from "@/components/walkthrough";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, Container, Monogram, TextLink } from "@/components/ui";
import { publishedProjects, type Screenshot } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";
import { profile } from "@/content/profile";

function readSteps(slug: string) {
  const cues = readFileSync(`public/walkthroughs/${slug}.vtt`, "utf8");
  function milliseconds(time: string) {
    const [hours, minutes, seconds] = time.split(":").map(Number);
    return ((hours * 60 + minutes) * 60 + seconds) * 1000;
  }
  return cues.trim().split("\n\n").slice(1).map(cue => {
    const [timing, ...lines] = cue.split("\n");
    const [start, end] = timing.split(" --> ").map(milliseconds);
    return { caption: lines.join(" "), duration: end - start };
  });
}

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

function ProjectFigure({ image, transition }: { image: Screenshot; transition?: string }) {
  return (
    <figure className="case-figure">
      <ViewTransition name={transition} enter="none" exit="none">
        <a className="case-image" href={image.src} aria-label={`Open full resolution: ${image.alt}`}>
          <Image src={image.src} width={image.width} height={image.height} alt={image.alt}
            preload={!!transition} sizes="(max-width: 740px) min(88vw, 496px), (max-width: 996px) 90vw, 896px" />
        </a>
      </ViewTransition>
      <figcaption>{image.caption}</figcaption>
    </figure>
  );
}

export default async function CaseStudy(props: Props) {
  const project = await lookup(props);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const product = (
    <>
      <h2 className="case-label">My contribution</h2>
      <p className="case-lead">{project.contribution}</p>
      <p className="text-accent">{project.stack.join(" · ")}</p>
      <div className="case-actions">
        {project.walkthrough && <a className="work-link" href="#walkthrough">Watch walkthrough ({project.walkthrough})</a>}
        {project.website && <TextLink href={project.website}>{project.siteLabel ?? "Visit site"}</TextLink>}
        <TextLink href={project.repository}>View code</TextLink>
      </div>
      <p className="text-muted">{project.access}</p>
      <ol className="flow" aria-label={project.slug === "hostel-manager" ? "Record relationships" : "Data flow"}>
        {project.flow.map(step => <li key={step}>{step}</li>)}
      </ol>
      {project.screenshots[0] && <ProjectFigure image={project.screenshots[0]} transition={`project-${project.slug}`} />}
      <section className="case-row">
        <h2>How it works</h2>
        <div>
          <p>{project.workflow}</p>
          {project.slug === "hostel-manager" && <>
            <table className="permissions">
              <caption className="sr-only">Permissions by role</caption>
              <tbody>
                <tr><th scope="row">Student</th><td>View own assignment, file a complaint and read replies.</td></tr>
                <tr><th scope="row">Admin</th><td>Assign beds, reply to complaints and update rent records.</td></tr>
              </tbody>
            </table>
            <code>bed INTEGER UNIQUE REFERENCES beds(id)</code>
          </>}
        </div>
      </section>
      {[
        [project.decisionTitle, project.decision],
        ["What I tested", project.verification],
      ].map(([title, description]) =>
        <section className="case-row" key={title}>
          <h2>{title}</h2>
          <p>{description}</p>
        </section>
      )}
      {project.walkthrough && (
        <section id="walkthrough" className="walkthrough">
          <h2 className="case-label">Local walkthrough · {project.walkthrough} · Fictional data</h2>
          <Walkthrough slug={project.slug} steps={readSteps(project.slug)} />
        </section>
      )}
      {project.screenshots.slice(1).map(image => <ProjectFigure key={image.src} image={image} />)}
      <section className="case-row">
        <h2>Code and tests</h2>
        <div>
          <div className="case-sources">
            {project.sources.map(([label, path]) => (
              <TextLink key={label} href={path.startsWith("https:") ? path : project.repository + "/blob/main/" + path}>{label}</TextLink>
            ))}
          </div>
          <p className="test-note">{project.slug === "noctratech" ? "From the portfolio checkout with the site source alongside it" : "From the project repository"}</p>
          <code>{project.testCommand}</code>
          {project.slug === "devconnect" && <details>
            <summary>Run the sample board locally</summary>
            <code>node -e &quot;require('./app').listen(3121,'127.0.0.1')&quot;</code>
            <p>Open <code>http://127.0.0.1:3121/projects/demo</code> and try React, Frontend and two hours a week. Run <code>npm run test:integration</code> only with a disposable local MongoDB database.</p>
          </details>}
        </div>
      </section>
    </>
  );
  return (
    <Container>
      <header>
        <Link href="/" aria-label="Anurag Singh home"><Monogram /></Link>
        <QuickNavigation />
        <Link href="/#work">All work</Link>
      </header>
      <main className="case" id="content" tabIndex={-1}>
        <ViewTransition enter="case-title" exit="none">
          <h1>{project.title}</h1>
        </ViewTransition>
        <BuildViews slug={project.slug}>{product}</BuildViews>
      </main>
      <footer className="flex flex-wrap justify-between gap-4">
        <Link className="work-link" href="/#work">All work</Link>
        <Link className="work-link" href={`/work/${next.slug}`}>Next · {next.title} <Arrow /></Link>
      </footer>
    </Container>
  );
}
