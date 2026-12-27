"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";
import "./build.css";

const loading = () => <p role="status">Loading the engineering view…</p>;
const labs = {
  devconnect: dynamic(() => import("./devconnect-lab"), { loading }),
  mailpulse: dynamic(() => import("./mailpulse-lab"), { loading }),
  "hostel-manager": dynamic(() => import("./hostel-lab"), { loading }),
  noctratech: dynamic(() => import("./noctratech-lab"), { loading }),
};

function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

const views = ["Product", "Engineering"];

export function BuildViews({ children, slug }: { children: ReactNode; slug: string }) {
  const engineering = useSyncExternalStore(subscribe, () => location.hash === "#engineering", () => false);
  const Engineering = Object.hasOwn(labs, slug) ? labs[slug as keyof typeof labs] : null;
  if (!Engineering) return children;
  const current = engineering ? 1 : 0;
  return <>
    <div className="build-bar">
      <div role="tablist" aria-label="Inside the Build">
        {views.map((view, index) => (
          <button key={view} role="tab" id={view + "-tab"} aria-selected={current === index}
            aria-controls={view + "-panel"} tabIndex={current === index ? 0 : -1}
            onClick={() => { location.hash = view.toLowerCase(); }}
            onKeyDown={event => {
              const key = event.key;
              if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) return;
              event.preventDefault();
              const next = key === "Home" ? 0 : key === "End" ? 1 : 1 - current;
              const tab = document.getElementById(views[next] + "-tab");
              tab?.focus();
              tab?.click();
            }}>{view}</button>
        ))}
      </div>
      <span>Inside the Build</span>
    </div>
    <div role="tabpanel" id="Product-panel" aria-labelledby="Product-tab" hidden={engineering} tabIndex={0}>
      {!engineering && children}
    </div>
    <div role="tabpanel" id="Engineering-panel" aria-labelledby="Engineering-tab" hidden={!engineering} tabIndex={0}>
      {engineering && <Engineering />}
    </div>
  </>;
}
