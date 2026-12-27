"use client";

import { useState } from "react";
import { matchCampus, reviewPair } from "@/lib/devconnect";
import { TextLink } from "./ui";
import { Flow } from "./lab-ui";


const source = "https://github.com/singhanurag0317-bit/DevConnect/blob/69818193fda5f576c024adb9a6540e111745e6d0/";
const stages = [
  ["Preferences", "Choose skills, a role and weekly hours. The public demo sends these fields as query parameters without signing you in."],
  ["Express", "GET /projects/demo checks the role and accepts whole hours from 0 to 40. It trims skills, removes duplicates and loads three fictional teams."],
  ["Matching", "The service compares each team with the same preferences. It divides earned points by the weight of the supplied factors, then sorts teams by score."],
  ["EJS results", "The server renders the ranked teams and their scoring breakdowns. The public demo uses sample projects and never writes a join request."],
];
const format = (n: number) => Number(n.toFixed(1));
function Matching() {
  const [skills, setSkills] = useState(["React"]);
  const [role, setRole] = useState("Frontend");
  const [hours, setHours] = useState("2");
  const { rows, score, total } = matchCampus(skills, role, hours === "" ? null : Number(hours));
  return <section>
    <p className="eyebrow">Matching playground · Simulation</p>
    <h2>What makes a match?</h2>
    <p>Campus atlas needs a frontend developer with React, CSS and four hours a week. Change your preferences to see how the score moves.</p>
    <div className="lab-grid">
      <div className="preferences">
        <fieldset><legend>Your skills</legend>
          <div className="choices">{["React","CSS","Node.js"].map(skill =>
            <button key={skill} aria-pressed={skills.includes(skill)} onClick={() =>
              setSkills(skills.includes(skill) ? skills.filter(s => s !== skill) : [...skills, skill])}>{skill}</button>
          )}</div>
        </fieldset>
        <label>Preferred role
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="">Any role</option>
            {["Frontend","Backend","Full stack","Mobile","Data / ML","Design","DevOps","Other"].map(r => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label>Hours per week
          <select value={hours} onChange={e => setHours(e.target.value)}>
            <option value="">Unspecified</option>
            {Array.from({ length: 41 }, (_, n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <button className="quiet" onClick={() => { setSkills(["React"]); setRole("Frontend"); setHours("2"); }}>Reset preferences</button>
      </div>
      <div className="breakdown">
        <output>{score === null ? "No score" : format(score) + "%"}<small>Project fit</small></output>
        <dl>{rows.map(row => <div key={row.name}>
          <dt>{row.name}</dt><dd>{row.points === null ? "Omitted" : format(row.points) + " / " + format(100 * row.weight / total) + " pts"}</dd>
        </div>)}</dl>
        <p>{!total ? "Choose at least one preference to calculate a score." : hours === "" ?
          "Hours are omitted. The remaining factors share all 100 points." : Number(hours) === 0 ?
          "Zero hours keeps availability in the calculation but earns no points." :
          "Availability earns full credit at four hours. Try zero hours, then Unspecified."}</p>
      </div>
    </div>
    <TextLink href={source + "services/matchingService.js#L11-L44"}>Scoring function</TextLink>
  </section>;
}

function DecisionLab() {
  const [conditional, setConditional] = useState(true);
  const [owner, setOwner] = useState(true);
  const [reverse, setReverse] = useState<boolean | null>(null);
  const result = reviewPair(conditional, owner, !!reverse);
  return <section>
    <p className="eyebrow">Decision Lab · Simulation</p>
    <h2>Two approvals, one open spot</h2>
    <p>Ira and Sam have pending requests. Two approvals arrive together. Choose how the server should handle them.</p>
    <fieldset>
      <legend>Write strategy</legend>
      <div className="choices">{[true, false].map(option =>
        <button key={String(option)} aria-pressed={conditional === option} onClick={() => {
          setConditional(option); setReverse(null);
        }}>{option ? "Conditional update" : "Separate read and write"}</button>
      )}</div>
    </fieldset>
    <label className="owner"><input type="checkbox" checked={owner} onChange={e => {
      setOwner(e.target.checked); setReverse(null);
    }} /> Reviewer owns the project</label>
    <div className="choices">
      <button className="action primary" onClick={() => setReverse(reverse === null ? false : !reverse)}>
        {reverse === null ? "Run approvals" : "Replay in reverse order"}</button>
      <button className="quiet" onClick={() => { setConditional(true); setOwner(true); setReverse(null); }}>Reset</button>
    </div>
    <div role="status" aria-atomic="true">
      {reverse !== null && <div className="trace">
        <ol>{result.results.map(({name, accepted}) => <li key={name}>
          <strong>{name}</strong> {accepted ? "Accepted" : "Still pending"}{conditional && (accepted ? " · 303 redirect" : " · 409 conflict")}
        </li>)}</ol>
        <p>{result.accepted} accepted · {result.slots} open</p>
        <p>{!owner ? "The owner check blocks both writes. Neither request changes." : conditional ?
          "The first write takes the last spot. MongoDB checks capacity again for the second write, so the second request stays pending." :
          "Both reads saw one spot. Each write saved zero remaining, but two people were accepted. This hypothetical approach overbooks the team."}</p>
      </div>}
    </div>
    <h3>How DevConnect handles it</h3>
    <p>Each project stores its owner, slot count and embedded requests. Each request references an applicant. The approval filter checks the owner, available capacity and the same pending request in one document.</p>
    <pre><code>{`const result = await Project.updateOne({
    _id: id, owner: req.user._id, ...(accepting && { slots: { $gt: 0 } }),
    requests: { $elemMatch: { _id: request, status: 'pending' } }
`}</code></pre>
    <p>The update sets the request status and decrements slots on acceptance. The integration test checks for one 303, one 409 and zero remaining slots. This simulation chooses the write order locally. It does not run MongoDB.</p>
    <div className="case-sources">
      <TextLink href={source + "routes/projects.js#L91-L104"}>Full update</TextLink>
      <TextLink href={source + "models/Project.js"}>Project schema</TextLink>
      <TextLink href={source + "tests/projects.test.js#L83-L89"}>Concurrency test</TextLink>
      <TextLink href={source + "tests/matching.test.js"}>Matching tests</TextLink>
    </div>
  </section>;
}

export default function DevConnectLab() {
  return <div className="lab"><Flow title="From preferences to a ranked list" stages={stages} /><Matching /><DecisionLab /></div>;
}
