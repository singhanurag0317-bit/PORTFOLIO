# Anurag Singh · Portfolio V2.5

Next.js App Router portfolio served by the existing Vercel project `portfolio-anurag` at https://portfolio-i5bp.vercel.app/. The four case studies are statically generated. The reserved flagship is a teaser with no detail route.

## Stack and structure

Next.js 16 and React 19 render TypeScript pages with Tailwind CSS 4, component CSS and locally hosted Space Grotesk and Instrument Serif. The site uses charcoal and sage regardless of OS theme or stored preferences. Motion styles respect reduced motion.

### Rendering and interactions

- The homepage and `src/app/work/[slug]/page.tsx` read typed content at build time. Server components check available documents and read walkthrough cues. The same ordered project list drives the grid, case navigation and sitemap.
- `scripts/images.mjs` uses Sharp before dev and build to produce responsive, content-hashed AVIF files and a manifest in `public/optimized`. HomeImage prioritizes the portrait and teaser. The four project covers load lazily. Each ProjectCard requests its screenshot on hover, focus or an explicit preview action. Case figures use Next Image and link to the original files.
- Navigation tracks visible sections. QuickNavigation builds the list of published destinations on the server. CommandPalette handles search, dialog focus, shortcuts and clipboard fallback. Press Ctrl+K or Command+K, use arrow keys and Enter, or tap the header search icon. Escape dismisses the dialog.
- BuildViews defaults to the server-rendered Product panel. The URL fragment `#engineering` selects a dynamically imported lab for that project. The tab state follows browser history. Both panels share one canonical URL. Each lab links to source evidence and runs a simulation locally using functions in `src/lib`. No project account or connected database is needed.
- The note index, individual notes, navigation, palette and sitemap use `publishedNotes` from `src/content/notes.ts`. Add only approved articles to the release branch. Keep all drafts and planned project material in private storage.

## Run locally

Use Node.js 24 and npm. From the checkout root run `npm ci` and `npm run dev`. Open http://localhost:3000. No service credentials are needed.

## Verify changes

```sh
npm run lint
npx next typegen
npm run typecheck
npm test
npm audit
npm run build
npm start
```

Run the commands above in order. The build generates the route types and static output. In a second terminal run `npx playwright install chromium` followed by `npm run e2e`. Set CHROMIUM_PATH for an existing Chromium executable or BASE_URL for another local preview. The browser suite checks navigation, keyboard access, project order and next links, images, PDF bytes and headers, redirects and missing pages. Contact tests intercept provider requests and cover invalid data, duplicate submissions, network failures, rate limits and success. Content tests cover configured files and project placement. Neither suite verifies third-party links or hosted application integrations.

For the optional contact-route check, place a trusted checkout of singhanurag0317-bit/noctratech-web alongside this repository and run `node tests/enquiry.mjs ../noctratech-web`. This executes the TypeScript handler with a simulated mail transport and synthetic inputs. It does not send mail.

## Edit content

- Update the introduction, contact details, skills and journey in `src/content/profile.ts`. A non-null portrait record with a public image path, dimensions and alt text replaces the labeled temporary portrait.
- Edit project metadata, demo conditions, source links, data flows and test commands in `src/content/projects.ts`. Keep homepage artwork under `public/images/covers` and genuine case screenshots under `public/images/projects`. Keep the teaser separate until a new flagship is ready.
- The silent walkthroughs under `public/walkthroughs` use timed captures from local fictional fixtures. Update both formats, the numbered screenshots and English WebVTT together. The step player and transcript share the same cue text and timing. Playback starts on request. An MP4 download is available separately. No student or mailbox access is needed.
- Update merged pull requests and certificate metadata in `src/content/credentials.ts`. Serve only approved documents from `public/documents`. Both résumé actions use the same file. Public files remain accessible on GitHub and the website even when search engines honor the noindex header. Rebuild after changing a file.
- Check image proportions and links when replacing assets. Keep the AS favicon and social preview in sync with the site.

## Release and recovery

Vercel previews always use noindex. Local builds default to noindex with a disallowed robots policy and empty sitemap. Leave SITE_URL unset for reviews. VERCEL_ENV=production selects the existing HTTPS origin in `src/lib/seo.ts`. For a domain migration update that origin and verify the canonical and Open Graph URLs, sitemap and redirects together.

1. Record the current main SHA and active Vercel deployment ID. Compare main against the reviewed base (`bd75560` for V2.5). Reconcile any divergence and rerun checks before merging. Review draft content for public repository visibility.
2. Only after release approval, merge the reviewed branch into main on singhanurag0317-bit/PORTFOLIO. Use the existing Vercel Git integration and production alias. Check the five public routes, engineering deep links, contact configuration, résumé redirect, six certificates, robots and sitemap. Verify that draft routes still return 404.
3. If production regresses, restore the recorded deployment in the same project. Revert the release through a reviewed Git change, then check the alias and affected paths again. Keep Git history and the earlier `backup/pre-v2-38cad49` branch intact.

### Contact delivery

The default public Formspree ID is `mbgyzdnp`. To change it, set
`FORMSPREE_FORM_ID` to the public ID after `https://formspree.io/f/`.
The form sends directly to this destination and requests JSON confirmation.
The public form ID is visible in the rendered page. The hidden `_gotcha` field catches basic bots. The client locks submissions while waiting for confirmation and preserves drafts after errors. Provider-side limits and filtering still matter. Review the Formspree spam folder and domain restrictions before enabling stricter filtering. Include the intended preview host if it needs to submit. Never send live test messages without approval.

Alternatively, set that ID to an empty string and configure both server-only variables
`RESEND_API_KEY` and `CONTACT_FROM` for a verified Resend sender. The API
uses the portfolio email as the fixed destination and the visitor's email
as the reply address. Never commit provider credentials.

Rebuild after changing configuration because the homepage is prerendered.
Without either configuration the form prepares an email draft. Browser
tests intercept submissions, so separately confirm inbox receipt before
claiming delivery. No provider is retried automatically.
