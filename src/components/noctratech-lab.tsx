"use client";

import { useState } from "react";
import { sampleEnquiry, simulateEnquiry } from "@/lib/enquiry";
import { Choices, Flow } from "./lab-ui";
import { TextLink } from "./ui";

const source = "https://github.com/singhanurag0317-bit/noctratech-web/blob/99a69f3d1d649fda71d17151c31fc6dd949b035b/src/app/api/send-mail/route.ts";
const stages = [
  ["Enquiry", "A visitor provides a name, email, business name and project description. The website passes these fields to a Next.js route."],
  ["Validation", "The route trims each string and rejects missing fields or an invalid address before it checks the server configuration."],
  ["Transport", "The configured mailbox is both sender and recipient. Nodemailer uses the visitor’s validated email as the reply address."],
  ["Response", "The route reports a successful send only after the transport accepts the message. A transport error returns HTTP 502."],
];
const fields = [
  ["name","Name"], ["email","Reply email"], ["businessName","Business"], ["projectDescription","Project brief"],
] as const;

export default function NoctraTechLab() {
  const [data, setData] = useState(sampleEnquiry);
  const [service, setService] = useState("Available");
  const [result, setResult] = useState<ReturnType<typeof simulateEnquiry> | null>(null);
  return <div className="lab">
    <Flow title="From enquiry to reply" stages={stages} />
    <section>
      <p className="eyebrow">Decision Lab · Simulation</p>
      <h2>When should the form report success?</h2>
      <p>Change a fictional enquiry and choose a mail service condition. Everything runs locally. No data leaves this page and no email is sent.</p>
      <div className="lab-grid">
        <div className="preferences">
          {fields.map(([key, label]) => <label key={key}>{label}
            <input autoComplete="off" value={data[key]} onChange={event => {
              setData({ ...data, [key]: event.target.value }); setResult(null);
            }} />
          </label>)}
          <button className="quiet" onClick={() => { setData({...data, email:"ari@"}); setResult(null); }}>Try invalid email</button>
        </div>
        <div className="breakdown">
          <Choices label="Mail service" items={["Available","Missing setup","Mail rejected"]} value={service}
            select={value => { setService(value); setResult(null); }} />
          <div className="choices lab-actions">
            <button className="action primary" onClick={() => setResult(simulateEnquiry(data,service))}>
              {result ? "Replay check" : "Run check"}</button>
            <button className="quiet" onClick={() => {
              setData(sampleEnquiry); setService("Available"); setResult(null);
            }}>Reset</button>
          </div>
          <div role="status" aria-atomic="true">
            {result ? <><h3>HTTP {result.status}</h3><p>{result.detail}</p></> :
              <p>Try an invalid address with missing setup. Which check runs first?</p>}
          </div>
        </div>
      </div>
    </section>
    <section>
      <p className="eyebrow">Implementation</p>
      <h2>Keeping replies with the visitor</h2>
      <pre><code>{`to: emailUser,
replyTo: email,`}</code></pre>
      <p>The server keeps credentials private and separates the business inbox from the reply address. Mock tests cover invalid input, missing credentials, rejection and acceptance. Transport acceptance alone cannot confirm inbox delivery.</p>
      <div className="case-sources">
        <TextLink href={source + "#L4-L20"}>Validation</TextLink>
        <TextLink href={source + "#L22-L42"}>Mail handling</TextLink>
        <TextLink href="https://github.com/singhanurag0317-bit/noctratech-web/pull/2">Contact form PR</TextLink>
      </div>
    </section>
  </div>;
}
