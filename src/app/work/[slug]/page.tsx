import { readFileSync } from "node:fs";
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
      <a className="case-image" href={image.src} aria-label={`Open full resolution: ${image.alt}`}>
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
        <h2 className="case-label">My contribution</h2>
        <p className="case-lead">{project.contribution}</p>
        <p className="text-accent">{project.stack.join(" · ")}</p>
        <div className="flex flex-wrap gap-x-8 mt-5">
          <TextLink href={project.repository}>View code</TextLink>
          {project.walkthrough && <a className="work-link" href="#walkthrough">Watch walkthrough ({project.walkthrough})</a>}
          {project.website && <TextLink href={project.website}>{project.siteLabel ?? "Visit site"}</TextLink>}
        </div>
        <p className="text-muted">{project.access}</p>
        <ol className="flow" aria-label={project.slug === "hostel-manager" ? "Record relationships" : "Data flow"}>
          {project.flow.map(step => <li key={step}>{step}</li>)}
        </ol>
        {project.screenshots[0] && <ProjectFigure image={project.screenshots[0]} first />}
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
        {project.walkthrough && (
          <section id="walkthrough" className="walkthrough">
            <h2 className="case-label">Local walkthrough · {project.walkthrough} · Fictional data</h2>
            <video controls playsInline preload="none" width="1120" height="740"
              aria-label={project.title + " local walkthrough"} poster={`/walkthroughs/${project.slug}/0.png`}>
              <source src={`/walkthroughs/${project.slug}.webm`} type="video/webm" />
              <source src={`/walkthroughs/${project.slug}.mp4`} type="video/mp4" />
              <track default kind="captions" label="English" srcLang="en" src={`/walkthroughs/${project.slug}.vtt`} />
            </video>
            <details>
              <summary>Read the steps and open screenshots</summary>
              <ol className="list-decimal pl-6 space-y-2">
                {readFileSync(`public/walkthroughs/${project.slug}.vtt`, "utf8")
                  .trim().split("\n\n").slice(1).map((cue, index) => (
                    <li key={cue}>
                      <a className="underline underline-offset-4" href={`/walkthroughs/${project.slug}/${index}.png`}>
                        {cue.split("\n").slice(1).join(" ")}
                        <span className="sr-only"> (screenshot)</span>
                      </a>
                    </li>
                  ))}
              </ol>
            </details>
          </section>
        )}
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
        <section className="case-row">
          <h2>Code and tests</h2>
          <div>
            <div className="flex flex-wrap gap-x-6">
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
      </main>
      <footer className="flex flex-wrap justify-between gap-4">
        <Link className="work-link" href="/#work">All work</Link>
        <Link className="work-link" href={`/work/${next.slug}`}>Next · {next.title} <Arrow /></Link>
      </footer>
    </Container>
  );
}
