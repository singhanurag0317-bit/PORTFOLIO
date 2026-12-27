import { useState } from "react";

export function Flow({ title, stages }: { title: string; stages: string[][] }) {
  const [step, setStep] = useState(0);
  return <section>
    <p className="eyebrow">Data flow</p>
    <h2>{title}</h2>
    <ol className="pipeline" aria-label={title}>
      {stages.map(([label], i) => <li key={label}>
        <button aria-pressed={i === step} onClick={() => setStep(i)}>
          <span aria-hidden="true">0{i + 1}</span>{label}
        </button>
      </li>)}
    </ol>
    <p className="stage" aria-live="polite"><span key={step}>{stages[step][1]}</span></p>
  </section>;
}

export function Choices({ label, items, value, select }: {
  label: string; items: string[]; value: string; select: (item: string) => void;
}) {
  return <fieldset>
    <legend>{label}</legend>
    <div className="choices">{items.map(item =>
      <button key={item} aria-pressed={item === value} onClick={() => select(item)}>{item}</button>
    )}</div>
  </fieldset>;
}
