// Server-rendered only. Keep review questions out of published content.
type Note = {
  status: "draft" | "published";
  slug: string;
  project: string;
  title: string;
  summary: string;
  problem: string;
  decision: string;
  code: string;
  evidence: [string, string][];
  verification: string;
  limit: string;
  takeaway: string;
  confirm?: string;
};

// Only approved articles belong in the release source.
export const notes: Note[] = [];

export const publishedNotes = notes.filter(note => note.status === "published" && !note.confirm);

export function minutes(note: Note) {
  const words = [note.problem, note.decision, note.code, note.verification, note.limit, note.takeaway].join(" ").split(/\s+/);
  return Math.ceil(words.length / 200);
}
