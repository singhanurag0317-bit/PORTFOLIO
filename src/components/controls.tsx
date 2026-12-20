"use client";

import { useRef, useState } from "react";
import { profile } from "@/content/profile";
import { Arrow } from "./ui";

export function CopyEmail() {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the address above to copy it.");
    }
  }
  return <div className="flex flex-wrap gap-x-3 items-center">
    <button type="button" className="text-link" onClick={copy}>Copy email</button>
    <small role="status">{feedback}</small>
  </div>;
}

export function Resume({ hero = false, pdf }: { hero?: boolean; pdf: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const label = hero ? <>View résumé <Arrow /></> : "Resume";
  const style = hero ? "action secondary" : "nav-resume";
  if (pdf) return <a href={pdf} className={style}>{label}</a>;
  return (
    <>
      <button className={style} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} aria-label="Résumé">
        <h2>Résumé</h2>
        <p>My résumé isn’t available online yet. You can request a copy by email.</p>
        <div className="flex flex-wrap items-center gap-6">
          <a className="action primary" href={`mailto:${profile.email}?subject=Resume%20request`}>Request by email</a>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}

export function Navigation({ pdf }: { pdf: string | null }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <nav aria-label="Main" onKeyDown={event => {
      if (event.key === "Escape" && open && !document.querySelector("dialog[open]")) {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={toggle} className="menu" aria-controls="navigation" aria-expanded={open}
        onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}
        <svg aria-hidden width="20" height="20" stroke="currentColor" strokeWidth="1.6">
          <path d={open ? "M3 3L17 17M3 17L17 3" : "M0 6H20M0 14H20"}/>
        </svg>
      </button>
      <div id="navigation" data-open={open}>
        {["Work", "About", "Contact"].map(item =>
          <a key={item} href={"#" + item.toLowerCase()} onClick={() => setOpen(false)}>{item}</a>
        )}
        <Resume pdf={pdf} />
      </div>
    </nav>
  );
}
