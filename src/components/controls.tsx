"use client";

import { useEffect, useRef, useState } from "react";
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
  const label = hero ? <>View résumé <Arrow /></> : "Résumé";
  const style = hero ? "action secondary" : "nav-resume";
  if (pdf) return <a href={pdf} className={style}>{label}{!hero && (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 16 16 4M5 4h11v11" />
    </svg>
  )}</a>;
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


const mainSections = ["Work", "About", "Contact"];
const withNotes = ["Work", "Notes", "About", "Contact"];

export function Navigation({ pdf, showNotes }: { pdf: string | null; showNotes: boolean }) {
  const sections = showNotes ? withNotes : mainSections;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const targets = sections.map(name => document.getElementById(name.toLowerCase()));
    let frame = 0;
    function update() {
      frame = 0;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = targets.findLast(section => section && section.getBoundingClientRect().top <=
        (nav.current?.closest("header")?.offsetHeight ?? 0) + 24);
      setActive(atEnd ? "contact" : current?.id ?? "");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 741px)");
    const close = () => setOpen(false);
    function outside(event: Event) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        close();
        toggle.current?.focus();
      }
    }
    document.addEventListener("click", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", close);
    window.addEventListener("pagehide", close);
    return () => {
      document.removeEventListener("click", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", close);
      window.removeEventListener("pagehide", close);
    };
  }, [open]);

  return (
    <nav ref={nav} aria-label="Main">
      <button ref={toggle} className="menu" aria-controls="navigation" aria-expanded={open}
        onClick={() => setOpen(value => !value)}>{open ? "Close" : "Menu"}
        <svg aria-hidden width="20" height="20" stroke="currentColor" strokeWidth="1.6">
          <path d={open ? "M3 3L17 17M3 17L17 3" : "M0 6H20M0 14H20"}/>
        </svg>
      </button>
      {open && <button type="button" className="menu-backdrop" tabIndex={-1}
        aria-label="Dismiss navigation" onClick={() => setOpen(false)} />}
      <div id="navigation" data-open={open} onClick={event => {
        if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
      }}>
        {sections.map(item =>
          <a key={item} aria-current={active === item.toLowerCase() ? "location" : undefined} href={"#" + item.toLowerCase()}>{item}<Arrow /></a>
        )}
        <Resume pdf={pdf} />
      </div>
    </nav>
  );
}

export function ContactForm({ action }: { action: string | null }) {
  const direct = Boolean(action);
  const formspree = action?.startsWith("https://formspree.io/f/");
  const inFlight = useRef(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);

  function openDraft(form: HTMLFormElement, gmail = false) {
    const fields = new FormData(form);
    const body = [fields.get("message"), "", fields.get("name"), fields.get("email")].join("\r\n");
    if (gmail) {
      const params = new URLSearchParams({ view: "cm", fs: "1", to: profile.email, su: "Portfolio enquiry", body });
      window.open(`https://mail.google.com/mail/?${params}`, "_blank", "noopener,noreferrer");
      return;
    }
    window.location.href = `mailto:${profile.email}?subject=Portfolio%20enquiry&body=${encodeURIComponent(body)}`;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setFailed(false);
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get("_honey") || fields.get("_gotcha")) return;
    const name = String(fields.get("name")).trim();
    const message = String(fields.get("message")).trim();
    if (!name || !message) {
      setStatus("Please enter your name and a message.");
      form.querySelector<HTMLElement>(name ? "textarea" : "input")?.focus();
      return;
    }
    if (!action) {
      openDraft(form, true);
      setStatus("Review the draft and press Send in Gmail.");
      return;
    }
    inFlight.current = true;
    setSending(true);
    setStatus("");
    try {
      fields.set("name", name);
      fields.set("message", message);
      const response = await fetch(action, {
        method: "POST",
        headers: formspree ? { Accept: "application/json" } : { "Content-Type": "application/json" },
        body: formspree ? fields : JSON.stringify(Object.fromEntries(fields)),
        signal: AbortSignal.timeout(25000),
      });
      const result = await response.json().catch(() => null);
      const accepted = formspree ? result?.ok === true : result?.success === true;
      if (!response.ok || !accepted) {
        setFailed(true);
        if (response.status === 429) setStatus("Please wait a moment before sending again.");
        else if (response.status === 400) setStatus("Check your name, email address and message.");
        else setStatus("Couldn’t confirm delivery. Your message is still here.");
        return;
      }
      form.reset();
      setStatus("Message sent. Thanks for getting in touch.");
    } catch {
      setFailed(true);
      setStatus("Couldn’t confirm delivery. Your message is still here.");
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <form className="contact-form" aria-label="Send a message" method="post" action={action ?? "/api/contact"} onSubmit={submit}>
      <label>Name<input name="name" autoComplete="name" maxLength={100} required readOnly={sending} /></label>
      <label>Email<input type="email" name="email" pattern=".+@.+[.].+" title="Enter an email address such as name@example.com" autoComplete="email" maxLength={254} required readOnly={sending} /></label>
      <div className="message-field"><label>Message<textarea aria-describedby="message-limit" name="message" rows={3} maxLength={3000} required readOnly={sending} /></label><small id="message-limit">Up to 3,000 characters</small></div>
      <input type="text" name={formspree ? "_gotcha" : "_honey"} hidden tabIndex={-1} autoComplete="off" />
      {formspree && <input type="hidden" name="subject" value="Portfolio enquiry" />}
      <div className="form-end">
        <button className="action primary" type="submit" disabled={sending}>
          {!direct ? "Continue in Gmail" : sending ? "Sending…" : "Send message"} <Arrow />
        </button>
        <p role="status" aria-atomic="true">{sending ? <span className="sr-only">Sending…</span> : status || (!direct && "Review and send your message in your email app.")}</p>
        <div className="flex flex-wrap gap-x-5">
          {failed && <button type="button" className="text-link" onClick={event => openDraft(event.currentTarget.form!, true)}>
            Open in Gmail <Arrow />
          </button>}
          {(!direct || failed) && <button type="button" className="text-link" onClick={event => { setStatus(""); openDraft(event.currentTarget.form!); }}>
            Open in email app <Arrow />
          </button>}
        </div>
      </div>
    </form>
  );
}
