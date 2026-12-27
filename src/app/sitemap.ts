import { publishedNotes } from "@/content/notes";
import type { MetadataRoute } from "next";
import { publishedProjects } from "@/content/projects";
import { site } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site) return [];
  const origin = site.origin;
  const paths = ["/", ...publishedProjects().map(({ slug }) => "/work/" + slug)];
  if (publishedNotes.length) paths.push("/notes", ...publishedNotes.map(note => "/notes/" + note.slug));
  return paths.map(path => ({ url: new URL(path, origin).href }));
}
