"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, ViewTransition, type ReactNode } from "react";
import type { Screenshot } from "@/content/projects";

type CardProps = {
  slug: string;
  title: string;
  sizes: string;
  cover: ReactNode;
  preview?: Screenshot;
  children: ReactNode;
};

export function ProjectCard({ slug, title, sizes, cover, preview, children }: CardProps) {
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const requested = hover || keyboard || pinned;
  const visible = requested && loaded && !failed;
  return (
    <article className="work-item" data-project={slug}
      onKeyDown={event => {
        if (event.key === "Escape") {
          setPinned(false);
          setKeyboard(false);
          setHover(false);
        }
      }}>
      <Link prefetch={false} href={`/work/${slug}`} className="project-link"
        onPointerEnter={event => setHover(event.pointerType === "mouse")}
        onPointerLeave={() => setHover(false)}
        onFocus={event => setKeyboard(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setKeyboard(false)}>
        <ViewTransition name={`project-${slug}`} enter="none" exit="none">
          <div className="work-cover" data-preview={visible}>
            {cover}
            {preview && (requested || loaded) && !failed && (
              <Image className="product-preview" src={preview.src} fill sizes={sizes}
                alt="" loading="eager" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
            )}
          </div>
        </ViewTransition>
        {children}
      </Link>
      {preview && <>
        <button className="preview-toggle" type="button" aria-pressed={pinned}
          disabled={failed}
          onClick={() => setPinned(value => !value)}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 12Q12-3 22 12Q12 27 2 12Z" /><circle cx="12" cy="12" r="3" />
          </svg>
          {failed ? "Failed" : pinned ? "Cover" : "Preview"}
          <span className="sr-only"> {title}</span>
        </button>
        <span className="sr-only" role="status">
          {failed ? "Preview unavailable. Open the case study for screenshots." : visible ? preview.alt : ""}
        </span>
      </>}
    </article>
  );
}
