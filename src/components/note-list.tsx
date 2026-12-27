import Link from "next/link";
import { minutes, publishedNotes } from "@/content/notes";

export function NoteList({ limit }: { limit?: number }) {
  return <ul className="note-list">
    {publishedNotes.slice(0, limit).map(note => <li key={note.slug}>
      <Link href={"/notes/" + note.slug}>{note.title}</Link>
      <small>{minutes(note)} min read</small>
      <p>{note.summary}</p>
    </li>)}
  </ul>;
}
