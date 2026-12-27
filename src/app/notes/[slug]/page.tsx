import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadingPage } from "@/components/reading";
import { TextLink } from "@/components/ui";
import { publishedNotes, minutes } from "@/content/notes";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{slug: string}> };
export const dynamicParams = false;
export function generateStaticParams() {
  return publishedNotes.map(({slug}) => ({slug}));
}
async function lookup({params}: Props) {
  const {slug} = await params;
  return publishedNotes.find(note => note.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const note = await lookup(props);
  return pageMetadata(note.title + " — Anurag Singh", note.summary, "/notes/" + note.slug);
}
export default async function NotePage(props: Props) {
  const note = await lookup(props);
  return <ReadingPage title={note.title}>
    <small>Engineering notes · {minutes(note)} min read</small>
    <p className="case-lead">{note.problem}</p>
    <h2>Design decision</h2><p>{note.decision}</p>
    <pre><code>{note.code}</code></pre>
    <h2>Verification</h2><p>{note.verification}</p>
    <h2>Limits</h2><p>{note.limit}</p>
    <h2>Takeaway</h2><p>{note.takeaway}</p>
    <div className="case-sources">{note.evidence.map(([name,url]) => <TextLink key={url} href={url}>{name}</TextLink>)}</div>
    <Link href={"/work/" + note.project + "#engineering"}>Explore the simulation</Link>
    <Link href="/notes">All notes</Link>
  </ReadingPage>;
}
