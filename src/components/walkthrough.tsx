"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function Walkthrough({ slug, steps }: {
  slug: string;
  steps: { caption: string; duration: number }[];
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const step = steps[index];
  const last = index === steps.length - 1;
  const path = `/walkthroughs/${slug}`;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (last) {
        setFinished(true);
        setPlaying(false);
      } else {
        setIndex(index + 1);
      }
    }, step.duration);
    return () => window.clearTimeout(timer);
  }, [playing, index, last, step.duration]);

  function move(to: number) {
    setPlaying(false);
    setFinished(false);
    setIndex(to);
  }

  return (
    <>
      <a className="step-image block" href={`${path}/${index}.png`} aria-label="Open this step at full resolution">
        <Image unoptimized src={`${path}/${index}.png`} width={1120} height={740} alt={step.caption} />
      </a>
      <div className="step-controls">
        <button type="button" disabled={!index} onClick={() => move(index - 1)}>Previous</button>
        <button type="button" onClick={() => {
          if (finished) move(0);
          setPlaying(!playing);
        }}>{playing ? "Pause" : finished ? "Replay" : "Play"}</button>
        <button type="button" disabled={last} onClick={() => move(index + 1)}>Next</button>
      </div>
      <p role="status" aria-atomic="true">Step {index + 1} of {steps.length} · {step.caption}</p>
      <details>
        <summary>Read the steps and open screenshots</summary>
        <ol className="list-decimal pl-6 space-y-2">
          {steps.map(({ caption }, i) => (
            <li key={i}>
              <a className="underline underline-offset-4" href={`${path}/${i}.png`}>
                {caption}<span className="sr-only"> (screenshot)</span>
              </a>
            </li>
          ))}
        </ol>
      </details>
      <a className="work-link" href={`${path}.mp4`} download>Download walkthrough (MP4)</a>
    </>
  );
}
