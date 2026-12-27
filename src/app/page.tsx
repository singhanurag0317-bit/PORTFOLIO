import { QuickNavigation } from "@/components/quick-navigation";
import { publishedNotes } from "@/content/notes";
import { Background, SiteFooter } from "@/components/background";
import { availablePdf } from "@/lib/documents";
import { HomeImage } from "@/components/home-image";
import { Arrow, Container, Monogram } from "@/components/ui";
import { Navigation, Resume } from "@/components/controls";
import { profile } from "@/content/profile";
import { WorkGrid } from "@/components/work";
import { pageMetadata, site } from "@/lib/seo";

export const metadata = pageMetadata(
  "Anurag Singh — Full-Stack Developer",
  "Anurag Singh is a full-stack developer and Computer Science undergraduate at GLA University. Explore his software projects, engineering decisions and open-source contributions.",
  "/",
);

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  homeLocation: { "@type": "Place", name: profile.location },
  affiliation: { "@type": "CollegeOrUniversity", name: "GLA University" },
  sameAs: Object.values(profile.social),
  url: site?.href,
  image: site && profile.portrait ? new URL(profile.portrait.src, site).href : undefined,
};

async function Portrait() {
  const photo = profile.portrait;
  const placeholder = !photo
    ? (await import("./temporary.png")).default : null;
  return (
    <figure>
      <div className="portrait">
        {(photo || placeholder) && <HomeImage src={photo?.src ?? placeholder!.src} alt={photo?.alt ?? ""}
          priority sizes="(max-width: 564px) 88vw, (max-width: 740px) 496px, (max-width: 1440px) 34vw, 480px" />}
      </div>
      {placeholder && <figcaption>Temporary portrait</figcaption>}
    </figure>
  );
}

export default function Home() {
  const pdf = availablePdf(profile.resume);
  return (
    <Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(person).replace(/</g, "\\u003c"),
      }} />
      <header>
        <a href="#" aria-label="Anurag Singh home"><Monogram /></a>
        <QuickNavigation />
        <Navigation pdf={pdf} showNotes={publishedNotes.length > 0} />
      </header>
      <main id="content" tabIndex={-1}>
        <section id="home" className="hero" aria-labelledby="name">
          <div>
            <h1 id="name">{profile.name}</h1>
            <p className="role">{profile.role}</p>
            <p className="intro">{profile.intro}</p>
            <p className="education">{profile.education}</p>
            <div className="actions">
              <a href="#work" className="action primary">Explore work <Arrow /></a>
              <Resume hero pdf={pdf} />
            </div>
          </div>
          <Portrait />
        </section>
        <section id="work" aria-labelledby="work-title" tabIndex={-1}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="work-title">Selected work</h2>
            <a className="work-link" href={profile.social.GitHub + "?tab=repositories"}>View repositories <Arrow /></a>
          </div>
          <WorkGrid />
        </section>
        <Background />
      </main>
      <SiteFooter />
    </Container>
  );
}
