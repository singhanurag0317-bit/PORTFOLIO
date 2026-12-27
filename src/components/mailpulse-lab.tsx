"use client";

import { useState } from "react";
import { classify, messages, syncThread } from "@/lib/mail-samples";
import { Choices, Flow } from "./lab-ui";
import { TextLink } from "./ui";

const source = "https://github.com/singhanurag0317-bit/mailpulse/blob/3de49f1b8506458989c79b2942f5971136bd8baf/";
const stages = [
  ["Thread", "The sync process retrieves a Gmail conversation. A bounce can quote an earlier application receipt in the same thread."],
  ["Signals", "The hiring hint searches the subject and snippet in rule order. The first matching rule wins, even if its phrase appears later in the text."],
  ["Priority", "Inbox priority is calculated separately. A matching keyword earns its rule weight once, with an extra eight points for a subject match."],
  ["Storage", "Supabase uses the account ID and Gmail thread ID together. A retry updates the same row while a different account keeps a separate record."],
];

export default function MailPulseLab() {
  const [sample, setSample] = useState(messages[0].label);
  const [policy, setPolicy] = useState("Failure first");
  const [rows, setRows] = useState<string[]>([]);
  const [last, setLast] = useState("");
  const message = messages.find(m => m.label === sample) ?? messages[0];
  const { hint, points, score, tier } = classify(message, policy === "Failure first");
  function sync() {
    const next = syncThread(rows, "demo", sample);
    setLast(next.length === rows.length ? "Updated existing thread" : "Inserted new thread");
    setRows(next);
  }
  return <div className="lab">
    <Flow title="From inbox to hiring hint" stages={stages} />
    <section>
      <p className="eyebrow">Decision Lab · Simulation</p>
      <h2>Did the application arrive?</h2>
      <p>A receipt can appear inside a delivery failure. Compare the two rule orders using fictional messages and the default scoring rules.</p>
      <Choices label="Sample message" items={messages.map(m => m.label)} value={sample}
        select={value => { setSample(value); setLast(""); }} />
      <div className="trace">
        <strong><mark>{message.subject}</mark>{message.starred && " · Starred"}</strong>
        <p>{message.snippet.startsWith("Delivery failed") ?
          <><mark>Delivery failed</mark>{message.snippet.slice(15)}</> : message.snippet}</p>
      </div>
      <Choices label="Hiring hint rule order" items={["Failure first", "Receipt first"]} value={policy} select={setPolicy} />
      <div className="lab-grid" aria-live="polite">
        <div>
          <p className="eyebrow">{policy === "Failure first" ? "MailPulse" : "Hypothetical"} · Hiring hint</p>
          <h3>{hint}</h3>
          <p>{sample === "Mixed signals" ? policy === "Failure first" ?
            "The bounce wins. Check the address before counting the application as received." :
            "The quoted receipt wins and hides a delivery problem. This could lead to a false confirmation." :
            "Only one hiring rule matches this sample. Switching the order gives the same hint."}</p>
        </div>
        <div className="breakdown">
          <output>{score}<small>{tier} · Inbox priority</small></output>
          <dl>{points.map(([name, amount]) => <div key={name}><dt>{name}</dt><dd>+{amount}</dd></div>)}</dl>
          <p>Rule order changes the hiring hint independently of this score.</p>
        </div>
      </div>
      <h3>Retry the same sync</h3>
      <p>Each sample represents one thread in a fictional account. Sync twice to see how a duplicate is avoided.</p>
      <div className="choices lab-actions">
        <button className="action primary" onClick={sync}>{last ? "Replay sync" : "Sync sample"}</button>
        <button className="quiet" onClick={() => {
          setRows([]); setLast(""); setPolicy("Failure first"); setSample(messages[0].label);
        }}>Reset</button>
      </div>
      <p role="status">{last && last + " · "}Stored threads {rows.length}</p>
    </section>
    <section>
      <p className="eyebrow">Implementation</p>
      <h2>One record per account and thread</h2>
      <pre><code>{"{ onConflict: 'account_id,gmail_thread_id' }"}</code></pre>
      <p>The shared engine tests cover scoring and hiring hints. This example models the upsert key in memory and uses a subset of the built-in rules. It never connects to Gmail or changes an application.</p>
      <div className="case-sources">
        <TextLink href={source + "packages/shared/src/hiring.ts"}>Rule order</TextLink>
        <TextLink href={source + "packages/shared/src/priority.ts"}>Priority rules</TextLink>
        <TextLink href={source + "apps/web/src/lib/sync-engine.ts#L256-L284"}>Thread sync</TextLink>
        <TextLink href={source + "packages/shared/src/__tests__/engine.test.ts"}>Engine tests</TextLink>
      </div>
    </section>
  </div>;
}
