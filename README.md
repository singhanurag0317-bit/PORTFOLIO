# Anurag Singh — Portfolio V2

Portfolio V2 uses the existing portfolio-i5bp.vercel.app production origin. Vercel production enables indexing, while local builds can simulate this with VERCEL_ENV=production. The labeled temporary portrait remains until profile.portrait is set. Both résumé controls link to the original supplied PDF. Public documents have a noindex header, which does not restrict access.

## Local development

Use Node 24 and npm 11. From the project directory run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. On this Cloud machine set `export npm_config_cache=/workspace/scratch/npm` first if the home directory cache is unavailable. The scripts select Webpack for the Tailwind PostCSS integration. No environment variables or external services are needed by the application.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Stop the development server before starting production on the same port. The tests check project placement, contribution URL structure and local asset paths. They do not contact third-party sites.

## Editing

- Change palette, type scale and local Fontsource faces in `src/app/globals.css`. Space Grotesk and Instrument Serif italic use Latin WOFF2 files under the SIL Open Font License. The AS mark in `public/as.svg` doubles as the favicon.
- Reuse the layout container, status, monogram and links from `src/components/ui.tsx`. The mobile navigation and résumé dialog live in src/components/controls.tsx.
- Edit profile, contact links, journey and toolkit in `src/content/profile.ts`. Confirm the proposed contact email before launch.
- Edit project summaries in `src/content/projects.ts`. Each entry generates a case study at `/work/[slug]`. The cover field selects original 16:9 artwork from public/images/covers for the homepage. Keep product screenshots in the case study. Subsequent images appear after the workflow explanation. Include accurate dimensions, alt text and a caption. Keep the separate flagship pending until verified material is supplied. While the flagship is pending, the teaser fills the reserved position without a detail route. Edit the teaser message and image path in the same file, or replace public/images/projects/flagship.png. Set the status to ready and supply a separate project with flagship placement to replace the teaser automatically.
- Update PR links and certificates in `src/content/credentials.ts`. Only the configured paths below are linked when their files exist.

## Awaiting assets and review

The six certificates are integrated for review. The unchanged master résumé is included under its public filename. Use approved images under `public/images/portrait` and `public/images/projects` with alt text and intrinsic pixel dimensions. Use synthetic demo data. Leave missing files out of the public directory.

Everything in `public` is served directly, even when ignored by Git. Keep private originals outside this folder. Review the resume for personal contact information and outdated projects. Place approved PDFs in `public/documents` and explicitly include only reviewed files in version control.

Indexing is disabled by default. Review the design, content, assets and final URL before enabling it. No remote or deployment is configured.

## Case study sources

Project descriptions draw on the supplied brief and public repositories. Review links inside each case study point to the relevant documentation or source. Screenshots under `public/images/projects` come from the following sources.

- [MailPulse sample inbox](https://github.com/singhanurag0317-bit/mailpulse/blob/main/docs/next-steps.webp) and [DevConnect matching board](https://github.com/singhanurag0317-bit/DevConnect/blob/main/docs/matching-preview.webp) are repository images with fictional data.
- [Hostel Manager’s local sandbox](https://github.com/singhanurag0317-bit/Hostel-Manager/tree/main/PROJECT/persistent-preview) supplied the student workflow and administrator reply screenshots. The fictional room assignment and desk light complaint were exercised locally with SQLite. The hosted version is invite-only and uses Turso. The older sign-in screenshot is unused.
- [MailPulse’s sample inbox](https://mailpulse-omega.vercel.app/demo), [DevConnect’s fictional dashboard](https://github.com/singhanurag0317-bit/DevConnect/blob/main/docs/dashboard-preview.webp), and [NoctraTech’s homepage](https://noctratech.me/) and [Services page](https://noctratech.me/services) supply the remaining views.
- All five covers are original PNGs from the asset bundle. Next Image serves responsive WebP variants.

No live mailbox, private student record or external enquiry was used.

## Adding approved PDFs

Copy only reviewed, public-safe files into `public/documents/`. Use the names below or change the paths in `src/content/profile.ts` and `src/content/credentials.ts`. Restart the development server or rebuild the static site after adding or removing a file.

| Document | Expected filename |
| --- | --- |
| Résumé | anurag-singh-resume.pdf |
| Deloitte via Forage | Deloitte Certificate.pdf |
| GirlScript participation | GSSoC-2026-Certificate.pdf |
| Infosys Springboard | html.pdf, css.pdf, bootstrap.pdf, js.pdf |

Both résumé actions point to the same file when present. Otherwise they open an email request dialog. Certificate titles become PDF links individually. Before publication, open each PDF and confirm its contents. The build checks file presence only.

## Milestone 5 · Motion, metadata and launch settings

The server renders the content before any interaction. CSS view timelines add a short entrance to sections and project links where supported. Reduced motion turns off the transitions, smooth scrolling and entrance effects. Keep the responsive image widths in `src/components/work.tsx` in sync with the grid spans in `src/app/globals.css`.

The homepage and case studies use `src/lib/seo.ts` for titles, descriptions and share metadata. The 1200 × 630 preview is `public/social.png`. The charcoal-backed AS icon is `public/favicon.svg`. Update both when the identity changes.

- Leave `SITE_URL` unset for private review. This keeps indexing disabled, blocks crawlers in robots.txt, omits canonical URLs and produces an empty sitemap. The private preview uses its own host for the share image. Social crawlers cannot access authenticated previews.
- Leave SITE_URL unset on Vercel previews. Rebuild and check the resulting canonical tags, social image, robots.txt and sitemap.xml. The sitemap includes the homepage and published projects. A pending flagship has no route.
- The local performance measurements use a production build. The development-only portrait is excluded. The teaser is included. Measure again with the final portrait and approved launch assets.
