"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import "./command-palette.css";

export type Command = { label: string; terms?: string } & (
  | { group: "Navigate" | "Project" | "Engineering" | "Note" | "PDF" | "Profile"; href: string }
  | { group: "Action" }
);

function searchKey(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Only transfer focus on routes requested from the palette, never on an ordinary load.
let focusAfterNavigation: string | undefined;

function destination(hash: string) {
  if (hash === "engineering") return document.getElementById("Engineering-tab");
  if (hash === "product") return document.getElementById("Product-tab");
  return document.getElementById(hash || "content");
}

function SearchIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="7.5" /><path d="M16 16l5 5" />
  </svg>;
}

export function CommandPalette({ commands, email }: { commands: Command[]; email: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const words = searchKey(query.trim()).split(/\s+/);
  const results = open ? commands.filter(command => {
    const key = searchKey([command.label, command.group, command.terms].join(" "));
    return words.every(word => key.includes(word));
  }) : [];
  const selected = results[index];

  function show() {
    const active = document.activeElement;
    previous.current = active instanceof HTMLElement && active !== document.body ? active : trigger.current;
    setQuery("");
    setIndex(0);
    setFeedback("");
    setOpen(true);
    dialog.current?.showModal();
    input.current?.focus({ preventScroll: true });
    if (list.current) list.current.scrollTop = 0;
  }

  function dismiss() {
    dialog.current?.close();
    setOpen(false);
    const target = previous.current;
    (target?.getClientRects().length ? target : trigger.current)?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (focusAfterNavigation === location.pathname + location.hash) {
      destination(location.hash.slice(1))?.focus({ preventScroll: true });
    }
    focusAfterNavigation = undefined;
    const key = trigger.current?.querySelector("kbd");
    if (key && /Mac|iPhone|iPad/.test(navigator.platform)) key.textContent = "⌘ K";

    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.key.toLowerCase() !== "k" ||
          !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (!dialog.current?.open && document.querySelector("dialog[open]")) return;
      event.preventDefault();
      if (!event.repeat) {
        if (dialog.current?.open) dismiss();
        else show();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  // The on-screen keyboard can resize the visual viewport without changing dvh.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !viewport) return;
    const fit = () => dialog.current?.style.setProperty("--available-height", viewport.height + "px");
    fit();
    viewport.addEventListener("resize", fit);
    return () => viewport.removeEventListener("resize", fit);
  }, [open]);

  async function run(command: Command) {
    if (command.group === "Action") {
      try {
        await navigator.clipboard.writeText(email);
        setFeedback("Email copied");
      } catch {
        setFeedback(email);
      }
      return;
    }
    dismiss();
    const { href } = command;
    if (command.group === "PDF" || command.group === "Profile") {
      window.location.assign(href);
      return;
    }
    const [path, hash] = href.split("#");
    if (path !== location.pathname) {
      focusAfterNavigation = href;
      router.push(href);
      return;
    }
    // Native hash changes let the current case study switch tabs without a reload.
    const caseView = command.group === "Engineering" || command.group === "Project";
    const fragment = hash || (caseView ? "product" : "");
    if (location.hash.slice(1) !== fragment) location.hash = fragment;
    const target = destination(fragment);
    target?.focus({ preventScroll: true });
    if (caseView || !hash) window.scrollTo(0, 0);
    else target?.scrollIntoView();
  }

  return <>
    <button type="button" ref={trigger} className="quick-open"
      aria-keyshortcuts="Control+k Meta+k" aria-haspopup="dialog" onClick={show}>
      <SearchIcon /><span className="sr-only">Open command palette</span><kbd>Ctrl K</kbd>
    </button>
    <dialog ref={dialog} className="palette" aria-label="Command palette"
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        event.preventDefault();
        if (event.target === input.current) event.currentTarget.querySelector<HTMLButtonElement>(".quick-close")?.focus();
        else input.current?.focus();
      }}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="palette-shell">
        <div className="palette-search">
          <SearchIcon />
          <input ref={input} type="text" role="combobox" aria-label="Search commands"
            aria-expanded={open} aria-controls="command-results" aria-autocomplete="list"
            aria-activedescendant={selected ? "command-" + index : undefined}
            autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
            placeholder="Search commands" value={query}
            onChange={event => {
              setQuery(event.target.value);
              setIndex(0);
              setFeedback("");
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing || !selected) return;
              if (event.key === "Enter") {
                event.preventDefault();
                if (!event.repeat) void run(selected);
              }
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const next = (index + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
                setFeedback("");
                setIndex(next);
                list.current?.children[next]?.scrollIntoView({ block: "nearest", behavior: "instant" });
              }
            }} />
          <button type="button" className="quick-close" aria-label="Close command palette" onClick={dismiss}>
            <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 4L16 16M4 16L16 4" />
            </svg>
          </button>
        </div>
        <ul ref={list} role="listbox" id="command-results" aria-label="Commands">
          {results.map((command, i) => (
            <li role="option" key={command.group + command.label} id={"command-" + i}
              aria-selected={i === index} onMouseDown={event => event.preventDefault()}
              onPointerMove={event => { if (event.pointerType === "mouse" && (event.movementX || event.movementY)) setIndex(i); }}
              onClick={() => void run(command)}>
              <span>{command.label}</span>
              <small>{command.group}</small>
            </li>
          ))}
        </ul>
        {!results.length && <div className="no-commands">No matches. Try “work” or “résumé”.</div>}
        <div className="palette-status">
          <span role="status">{feedback || (results.length === 1 ? "1 result" : results.length + " results")}</span>
          <span aria-hidden="true">↑ ↓ Move&emsp;↵ Select&emsp;Esc Close</span>
        </div>
      </div>
    </dialog>
  </>;
}
