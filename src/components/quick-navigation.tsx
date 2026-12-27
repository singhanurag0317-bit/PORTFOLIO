import { publishedProjects, supportingProjects } from "@/content/projects";
import { publishedNotes } from "@/content/notes";
import { profile } from "@/content/profile";
import { availablePdf } from "@/lib/documents";
import { CommandPalette, type Command } from "./command-palette";

export function QuickNavigation() {
  const pdf = availablePdf(profile.resume);
  const projects = publishedProjects();
  const commands: Command[] = [
    { label: "Explore projects", group: "Navigate", href: "/#work", terms: "selected work" },
    { label: "Go home", group: "Navigate", href: "/" },
    { label: "About me", group: "Navigate", href: "/#about", terms: "currently" },
    { label: "Contact me", group: "Navigate", href: "/#contact", terms: "email message" },
  ];
  if (pdf) commands.push({ label: "View résumé", group: "PDF", href: pdf, terms: "cv" });
  commands.push({ label: "Copy email address", group: "Action" });
  for (const { slug, title } of projects) {
    commands.push({ label: title, group: "Project", href: "/work/" + slug, terms: "product case study" });
  }
  for (const { slug, title } of supportingProjects) {
    commands.push({ label: title, group: "Engineering", href: "/work/" + slug + "#engineering", terms: "inside the build decision lab" });
  }
  if (publishedNotes.length) {
    commands.push({ label: "Engineering notes", group: "Navigate", href: "/notes" });
    for (const note of publishedNotes) {
      commands.push({ label: note.title, group: "Note", href: "/notes/" + note.slug });
    }
  }
  commands.push(
    { label: "GitHub", group: "Profile", href: profile.social.GitHub },
    { label: "LinkedIn", group: "Profile", href: profile.social.LinkedIn },
    { label: "Technical skills", group: "Navigate", href: "/#skills-title" },
    { label: "Education and journey", group: "Navigate", href: "/#journey-title", terms: "experience" },
    { label: "Open source", group: "Navigate", href: "/#source-title", terms: "contributions" },
    { label: "Certifications", group: "Navigate", href: "/#cert-title", terms: "certificates" },
  );
  return <CommandPalette commands={commands} email={profile.email} />;
}
