import { notFound } from "next/navigation";
import { NoteList } from "@/components/note-list";
import { ReadingPage } from "@/components/reading";
import { publishedNotes } from "@/content/notes";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Engineering notes — Anurag Singh", "Implementation decisions, evidence and limitations from my projects.", "/notes");

export default function Notes() {
  if (!publishedNotes.length) notFound();
  return <ReadingPage title="Engineering notes"><NoteList /></ReadingPage>;
}
