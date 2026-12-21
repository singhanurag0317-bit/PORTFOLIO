import type { Metadata } from "next";
import { profile } from "@/content/profile";

// Never use a Vercel preview hostname as a canonical URL.
const origin = process.env.VERCEL_ENV === "production"
  ? "https://portfolio-i5bp.vercel.app"
  : process.env.VERCEL_ENV ? undefined : process.env.SITE_URL;
export const site = origin ? new URL(origin) : null;
if (site && (site.protocol !== "https:" || site.href !== site.origin + "/")) {
  throw new Error("SITE_URL must be an HTTPS origin without a path.");
}

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = site ? new URL(path, site) : undefined;
  const image = {
    url: "/social.png", width: 1200, height: 630,
    alt: profile.name + " — " + profile.role,
  };
  return {
    title, description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title, description, url, type: "website", siteName: profile.name, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
