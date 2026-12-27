import Link from "next/link";
import { publishedNotes } from "@/content/notes";
import { NoteList } from "./note-list";
import { ContactForm, CopyEmail } from "./controls";
import { profile, skills, journey, currently } from "@/content/profile";
import { contributions, courses, primaryCertificates, type Certificate } from "@/content/credentials";
import { availablePdf } from "@/lib/documents";
import { Monogram, TextLink } from "./ui";
import "./background.css";

function CertificateTitle({ item }: { item: Certificate }) {
  const pdf = availablePdf(item.pdf);
  return pdf ? <a href={pdf}>{item.title} <small>· PDF</small></a> : item.title;
}

const examples: Record<string, string> = {
  React: "/work/noctratech",
  "Express.js": "/work/devconnect#engineering",
  "Node.js": "/work/devconnect",
  TypeScript: "/work/hostel-manager",
  "Next.js": "/work/mailpulse",
  "Authentication and authorization": "/work/hostel-manager",
  SQL: "/work/hostel-manager",
  MongoDB: "/work/devconnect",
  "Testing fundamentals": contributions[0].url,
};

function contactAction() {
  const id = process.env.FORMSPREE_FORM_ID ?? "mbgyzdnp";
  if (id && /^[a-zA-Z0-9_-]+$/.test(id)) return `https://formspree.io/f/${id}`;
  return process.env.RESEND_API_KEY && process.env.CONTACT_FROM ? "/api/contact" : null;
}

export function Background() {
  return (
    <>
      {publishedNotes.length > 0 && <section className="bio split" id="notes" aria-labelledby="notes-title">
        <div>
          <h2 id="notes-title">Engineering notes</h2>
          <Link href="/notes" className="text-link">All notes →</Link>
        </div>
        <NoteList limit={3} />
      </section>}
      <section className="bio split" id="about" aria-labelledby="about-title" tabIndex={-1}>
        <div>
          <h2 id="about-title">About me</h2>
          <p className="philosophy">{profile.philosophy}</p>
        </div>
        <div>
          <p className="statement">{profile.about}</p>
          <p className="body-copy">{profile.approach}</p>
        </div>
        <div className="current-label"><h3>Currently</h3></div>
        <dl className="current-list">
          {Object.entries(currently).map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          )}
        </dl>
      </section>

      <section className="bio" aria-labelledby="skills-title">
        <h2 id="skills-title" tabIndex={-1}>Technical skills</h2>
        <dl className="skills-list">
          {Object.entries(skills).map(([category, items]) => (
            <div key={category}>
              <dt>{category}</dt>
              <dd>
                <ul>{items.map(item => <li key={item}>{examples[item] ? <a href={examples[item]}>{item}</a> : item}</li>)}</ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bio split" aria-labelledby="journey-title">
        <h2 id="journey-title" tabIndex={-1}>Education and journey</h2>
        <ol className="journey">
          {journey.map(({ title, detail, date }) => (
            <li key={title}>
              <h3>{title}</h3>
              {date && <span>{date}</span>}
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bio" aria-labelledby="source-title">
        <h2 id="source-title" tabIndex={-1}>Open source</h2>
        <ul className="contributions">
          {contributions.map(({ project, change, url, merged, detail }) => (
            <li key={project}>
              <div><h3>{project}</h3><small className="text-accent">Merged · {merged}</small></div>
              <div className="contribution-copy">
                <p>{change}</p>
                <details>
                  <summary>Details<span className="sr-only"> for {project}</span></summary>
                  <p>{detail}</p>
                </details>
              </div>
              <TextLink href={url}><span className="sr-only">{project} pull request </span>PR #{url.split("/").pop()}</TextLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="bio split" aria-labelledby="cert-title">
        <h2 id="cert-title" tabIndex={-1}>Certifications</h2>
        <div className="certificates">
          {primaryCertificates.map(item => (
            <div key={item.title}>
              <p>{item.issuer}</p>
              <h3><CertificateTitle item={item} /></h3>
              {item.date && <span>Completed {item.date}</span>}
            </div>
          ))}
          <details>
            <summary>{courses[0].issuer} · {courses.length} PDFs</summary>
            <ul>
              {courses.map(item => (
                <li key={item.title}>
                  <div><CertificateTitle item={item} /></div>
                  <span>{item.date}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      <section className="bio split" aria-labelledby="interests-title">
        <h2 id="interests-title">Beyond coding</h2>
        <p className="statement">{profile.interests}</p>
      </section>

      <section className="bio" id="contact" tabIndex={-1} aria-labelledby="contact-title">
        <div>
          <h2 id="contact-title">Contact</h2>
          <a className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <CopyEmail />
          <div className="profiles">
            <TextLink href={profile.social.GitHub}>GitHub</TextLink>
            <TextLink href={profile.social.LinkedIn}>LinkedIn</TextLink>
          </div>
          <div className="profiles secondary-profiles">
            {(["LeetCode", "X", "Instagram"] as const).map(name =>
              <TextLink key={name} href={profile.social[name]}>{name}</TextLink>
            )}
          </div>
        </div>
        <ContactForm action={contactAction()} />
      </section>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="colophon">
      <a href="#" aria-label="Anurag Singh, back to top"><Monogram /></a>
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <a href="#">Back to top ↑</a>
    </footer>
  );
}
