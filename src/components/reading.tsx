import { QuickNavigation } from "@/components/quick-navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container, Monogram } from "./ui";

export function ReadingPage({ title, children }: { title: string; children: ReactNode }) {
  return <Container>
    <header><Link href="/" aria-label="Anurag Singh home"><Monogram /></Link><QuickNavigation /><Link href="/#work">All work</Link></header>
    <main id="content" tabIndex={-1} className="case reading">
      <h1>{title}</h1>
      {children}
    </main>
  </Container>;
}
