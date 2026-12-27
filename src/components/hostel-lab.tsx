"use client";

import { useState } from "react";
import { assignBed } from "@/lib/assignment";
import { Flow, Choices } from "./lab-ui";
import { TextLink } from "./ui";

const source = "https://github.com/singhanurag0317-bit/Hostel-Manager/blob/251ce88b76d9dcc99dd49a00531a687cc66b4e55/PROJECT/hosted-release/";
const stages = [
  ["Room", "Each room contains numbered beds. A bed references its room, so bed 1 in two different rooms has two distinct IDs."],
  ["Access", "The server checks the session. Only administrators can assign beds. A student attempting the same write receives HTTP 403."],
  ["Assignment", "The update checks for an active student and an existing bed. A missing bed or inactive student returns HTTP 404."],
  ["Database", "Students store a nullable bed reference. A unique constraint allows multiple unassigned students but just one occupant per bed."],
];
const reasons: Record<string,string> = {
  "Disable submit": "Each administrator clicks once in a separate browser. Disabling a button only stops repeated clicks in that browser.",
  "Check first": "Both reads finish before either save. Both see a free bed, so the earlier availability checks cannot guarantee exclusive use.",
  "Unique constraint": "The first write succeeds. The next one violates uniqueness, so the route returns HTTP 409 and leaves that student unassigned.",
};

export default function HostelLab() {
  const [strategy, setStrategy] = useState("Unique constraint");
  const [bed, setBed] = useState("101 · Bed 1");
  const [viewer, setViewer] = useState("Administrator");
  const [reverse, setReverse] = useState<boolean | null>(null);
  const rows = assignBed(strategy, !!reverse);
  const actual = strategy === "Unique constraint";
  const admin = viewer === "Administrator";
  const mine = rows.find(row => row.student === viewer);
  return <div className="lab">
    <Flow title="From room to student record" stages={stages} />
    <section>
      <p className="eyebrow">Decision Lab · Simulation</p>
      <h2>Who gets the last free bed?</h2>
      <p>Two administrators choose the same bed for Mira and Ravi. Run the assignments, then switch to either fictional student to see their record.</p>
      <Choices label="Viewing as" items={["Administrator", "Mira", "Ravi"]} value={viewer} select={setViewer} />
      {admin && <>
        <Choices label="Room and bed" items={["101 · Bed 1", "102 · Bed 2"]} value={bed}
          select={value => { setBed(value); setReverse(null); }} />
        <Choices label="Protection" items={Object.keys(reasons)} value={strategy}
          select={value => { setStrategy(value); setReverse(null); }} />
        <div className="choices lab-actions">
          <button className="action primary" onClick={() => setReverse(reverse === null ? false : !reverse)}>
            {reverse === null ? "Run assignments" : "Replay in reverse order"}</button>
          <button className="quiet" onClick={() => {
            setReverse(null); setBed("101 · Bed 1"); setStrategy("Unique constraint");
          }}>Reset</button>
        </div>
      </>}
      <div role="status" aria-atomic="true">
        {!admin ? <div className="trace">
          <strong>{viewer} · {reverse !== null && !mine?.conflict ? "Room " + bed : "Unassigned"}</strong>
          <p>Students can see only their own assignment. Only an administrator can change it.</p>
        </div> : reverse !== null && <div className="trace">
          <p>Room {bed} · {actual ? "Database rule" : "Hypothetical without uniqueness"}</p>
          <ol>{rows.map(row => <li key={row.student}><strong>{row.student}</strong>
            {row.conflict ? "Unassigned · 409 conflict" : "Assigned"}</li>)}</ol>
          <p>{reasons[strategy]}</p>
        </div>}
      </div>
    </section>
    <section>
      <p className="eyebrow">Implementation</p>
      <h2>One constraint protects every write</h2>
      <pre><code>bed INTEGER UNIQUE REFERENCES beds(id)</code></pre>
      <p>The project test assigns a bed twice and checks for a conflict. This simulation fixes the order of two competing writes. The concurrency check was local to libSQL and has yet to be repeated on hosted Turso.</p>
      <div className="case-sources">
        <TextLink href={source + "schema.mjs"}>Schema</TextLink>
        <TextLink href={source + "application.mjs#L70-L95"}>Access and updates</TextLink>
        <TextLink href={source + "application.test.mjs#L45-L46"}>Conflict test</TextLink>
      </div>
    </section>
  </div>;
}
