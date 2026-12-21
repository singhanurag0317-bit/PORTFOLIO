import Link from "next/link";
import { ContactForm, CopyEmail } from "./controls";
import { profile, skills, journey } from "@/content/profile";
import { contributions, courses, primaryCertificates, type Certificate } from "@/content/credentials";
import { availablePdf } from "@/lib/documents";
import { Monogram, TextLink } from "./ui";
import "./background.css";

function CertificateTitle({ item }: { item: Certificate }) {
  const pdf = availablePdf(item.pdf);
  return pdf ? <a href={pdf}>{item.title} <small>· PDF</small></a> : item.title;
}

const examples: Record<string, string> = {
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
      <section className="bio split" id="about" aria-labelledby="about-title" tabIndex={-1}>
        <div>
          <h2 id="about-title">About me</h2>
          <p className="philosophy">{profile.philosophy}</p>
        </div>
        <div>
          <p className="statement">{profile.about}</p>
          <p className="body-copy">{profile.approach}</p>
          <p className="body-copy">
            In <Link prefetch={false} href="/work/hostel-manager">Hostel Manager</Link>, I asked what would happen if two people assigned the same bed at once. A database constraint prevents the second assignment.
          </p>
          <p className="body-copy">{profile.growth}</p>
        </div>
      </section>

      <section className="bio" aria-labelledby="skills-title">
        <h2 id="skills-title">Technical skills</h2>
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
        <h2 id="journey-title">Education and journey</h2>
        <ul className="journey">
          {journey.map(({ title, detail, date }) => (
            <li key={title}>
              <h3>{title}</h3>
              {date && <span>{date}</span>}
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bio" aria-labelledby="source-title">
        <h2 id="source-title">Open source</h2>
        <ul className="contributions">
          {contributions.map(({ project, change, url, merged }) => (
            <li key={project}>
              <div><h3>{project}</h3><small className="text-accent">Merged · {merged}</small></div>
              <p>{change}</p>
              <TextLink href={url}><span className="sr-only">{project} pull request </span>PR #{url.split("/").pop()}</TextLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="bio split" aria-labelledby="cert-title">
        <h2 id="cert-title">Certifications</h2>
        <div className="certificates">
          {primaryCertificates.map(item => (
            <div key={item.title}>
              <p>{item.issuer}</p>
              <h3><CertificateTitle item={item} /></h3>
              {item.date && <span>Completed {item.date}</span>}
            </div>
          ))}
          <h3>{courses[0].issuer}</h3>
          <ul>
            {courses.map(item => (
              <li key={item.title}>
                <div><CertificateTitle item={item} /></div>
                <span>{item.date}</span>
              </li>
            ))}
          </ul>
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
            {Object.entries(profile.social).map(([name, href]) =>
              <TextLink key={name} href={href}>{name}</TextLink>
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
