import type { Metadata } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/seo";
import "./globals.css";

const grotesk = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--grotesk",
  display: "swap",
});

const instrument = localFont({
  src: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
  weight: "400",
  style: "italic",
  variable: "--instrument",
  preload: false,
  display: "swap",
});

const preview = process.env.CODEX_PREVIEW_HOST;
export const metadata: Metadata = {
  metadataBase: site ?? new URL(preview ? "https://" + preview : "http://localhost:" + (process.env.PORT || 3000)),
  icons: { icon: "/favicon.svg" },
  robots: { index: !!site, follow: !!site },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${instrument.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
