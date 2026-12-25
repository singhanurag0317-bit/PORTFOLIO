import type { NextConfig } from "next";

const previewHost = process.env.CODEX_PREVIEW_HOST;

export default {
  async redirects() {
    const legacyPages = [
      { source: "/index.html", destination: "/" },
      { source: "/projects.html", destination: "/#work" },
      { source: "/about.html", destination: "/#about" },
      { source: "/skills.html", destination: "/#skills-title" },
      { source: "/certificates.html", destination: "/#cert-title" },
      { source: "/contact.html", destination: "/#contact" },
    ].map(route => ({ ...route, permanent: true }));
    return [
      ...legacyPages,
      {
        source: "/documents/anurag-singh-resume.pdf",
        destination: "/documents/anurag-singh-resume-d5deb93d.pdf",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [{
      source: "/optimized/:file.avif",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }, {
      source: "/documents/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }];
  },
  experimental: { inlineCss: true },
  devIndicators: false,
  images: { deviceSizes: [480, 544, 640, 704, 768, 896, 1080, 1366, 1920] },
  ...(previewHost && { allowedDevOrigins: [previewHost] }),
} satisfies NextConfig;
