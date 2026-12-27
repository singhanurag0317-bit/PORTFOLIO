// A bounded subset of MailPulse's default rules for the three fixed fixtures.
export const messages = [
  { label: "Mixed signals", subject: "Application received", snippet: "Delivery failed. The original message is attached below.", starred: false },
  { label: "Receipt", subject: "Application received", snippet: "We will review your details this week.", starred: false },
  { label: "Interview", subject: "Interview scheduled", snippet: "Your slot is on Friday at noon.", starred: true },
];

export function classify(message: typeof messages[number], failureFirst: boolean) {
  const { subject, snippet, starred } = message;
  const text = (subject + " " + snippet).toLowerCase();
  const hints = ["Delivery failed", "Interview scheduled", "Application received"];
  const matches = hints.filter(hint => text.includes(hint.toLowerCase()));
  const hint = failureFirst ? matches[0] : matches.at(-1);
  const points: [string, number][] = [];
  if (starred) points.push(["Starred", 35]);
  for (const [word, weight] of [["interview", 42], ["application", 28]] as const) {
    if (text.includes(word)) {
      points.push([word + " keyword", weight]);
      if (subject.toLowerCase().includes(word)) points.push(["Subject match", 8]);
    }
  }
  const score = points.reduce((sum, [, n]) => sum + n, 0);
  return { hint: hint === "Interview scheduled" ? "Interview" : hint, points, score,
    tier: score >= 60 ? "P1" : score >= 30 ? "P2" : "NORMAL" };
}

export function syncThread(rows: string[], account: string, thread: string) {
  return [...new Set([...rows, account + "/" + thread])];
}
