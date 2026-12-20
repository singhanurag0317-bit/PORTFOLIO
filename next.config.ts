import type { NextConfig } from "next";

const previewHost = process.env.CODEX_PREVIEW_HOST;

export default {
  async redirects() {
    return [
      { source: "/index.html", destination: "/" },
      { source: "/projects.html", destination: "/#work" },
      { source: "/about.html", destination: "/#about" },
      { source: "/skills.html", destination: "/#skills-title" },
      { source: "/certificates.html", destination: "/#cert-title" },
      { source: "/contact.html", destination: "/#contact" },
    ].map(route => ({ ...route, permanent: true }));
  },
  async headers() {
    return [{
      source: "/documents/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }];
  },
  devIndicators: false,
  images: { deviceSizes: [480, 544, 640, 704, 768, 896, 1080, 1366, 1920] },
  ...(previewHost && { allowedDevOrigins: [previewHost] }),
} satisfies NextConfig;
