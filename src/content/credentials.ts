import type { Pdf } from "./profile";

export const contributions = [
  { project: "Cara", merged: "Aug 2026", change: "Blocked cancellation after fulfillment in the API, disabled the action in the UI and added regression tests.", url: "https://github.com/janavipandole/Cara/pull/5762" },
  { project: "NyayaVanni", merged: "Jul 2026", change: "Added PNG export for the legal knowledge graph, keeping the active theme and excluding on-screen controls.", url: "https://github.com/choudharyms/NyayaVanni/pull/582" },
  { project: "SpectraX", merged: "Jun 2026", change: "Built an SVG dial that updates joint angles frame by frame during exercise.", url: "https://github.com/Somil450/spectrax_1/pull/592" },
];

export type Certificate = { title: string; issuer: string; date?: string; pdf: Pdf };

export const primaryCertificates: Certificate[] = [
  { pdf: "/documents/Deloitte Certificate.pdf", title: "Technology Job Simulation", issuer: "Deloitte via Forage", date: "4 January 2026" },
  { pdf: "/documents/GSSoC-2026-Certificate.pdf", title: "GirlScript Summer of Code 2026 — Certificate of Participation", issuer: "GirlScript Foundation" },
];

export const courses: Certificate[] = ([
  { pdf: "/documents/html.pdf", title: "HTML5 - The Language", date: "31 October 2025" },
  { pdf: "/documents/css.pdf", title: "CSS3", date: "31 October 2025" },
  { pdf: "/documents/bootstrap.pdf", title: "Creating Responsive Web Pages using Bootstrap 4", date: "1 November 2025" },
  { pdf: "/documents/js.pdf", title: "JavaScript", date: "9 November 2025" },
] satisfies Omit<Certificate, "issuer">[]).map(course => ({ ...course, issuer: "Infosys Springboard" }));
