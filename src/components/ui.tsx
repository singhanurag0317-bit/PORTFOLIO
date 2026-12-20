import Image from "next/image";
import type { ReactNode } from "react";

export function Container({ children }: { children: ReactNode }) {
  return <div className="container-frame">{children}</div>;
}

export function Monogram() {
  return <Image src="/as.svg" alt="AS" width={40} height={25} unoptimized />;
}


export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-link">
      {children}
      <svg aria-hidden width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 16 16 4M5 4h11v11" />
      </svg>
    </a>
  );
}

export function Arrow() {
  return (
    <svg aria-hidden width="1.1em" height="1.1em" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M2 10H17M11 4L17 10L11 16" />
    </svg>
  );
}
