import type { Artwork } from "./profile";

export type Screenshot = Artwork & { caption: string };

export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  repository: string;
  website?: string;
  access: string;
  screenshots: Screenshot[];
  contribution: string;
  decision: string;
  workflow: string;
  verification: string;
  flow: string[];
  sources: [string, string][];
  testCommand: string;
  walkthrough?: string;
  siteLabel?: string;
};

export type SupportingProject = Project & { placement: "supporting"; cover: string; highlights: string[]; availability: string };
export type FeaturedProject = Project & { placement: "flagship" };
export type Flagship = { status: "pending" } |
  { status: "ready"; project: FeaturedProject };

export const teaser = {
  image: "/images/projects/flagship.png",
  message: "Currently building something new — more details soon.",
};

export const flagship: Flagship = { status: "pending" };


export const supportingProjects: SupportingProject[] = [
  {
    placement: "supporting",
    slug: "mailpulse",
    cover: "/images/covers/mailpulse.png",
    title: "MailPulse",
    summary: "Flags hiring emails and deadlines across Gmail accounts and shows which rules matched.",
    stack: ["Next.js", "TypeScript", "Supabase", "Gmail API", "Expo"],
    repository: "https://github.com/singhanurag0317-bit/mailpulse",
    website: "https://mailpulse-omega.vercel.app/demo",
    access: "Six fictional emails. No sign-in or mailbox connection required.",
    siteLabel: "Try sample inbox",
    screenshots: [
      {
        src: "/images/projects/next-steps.webp", width: 1366, height: 850,
        alt: "Hiring messages filtered by next step, with matching phrases highlighted",
        caption: "The sample inbox shows which words triggered each suggestion.",
      },
      {
        src: "/images/projects/sample-inbox.png", width: 1366, height: 850,
        alt: "Sample inbox with priority filters and a link to the application tracker",
        caption: "Six fictional messages let visitors try the filters without connecting Gmail.",
      },
    ],
    contribution: "I built a dashboard for reviewing hiring emails across several Gmail accounts. The challenge was deciding which messages need attention while keeping each decision easy to check.",
    workflow: "Open the sample inbox and choose Next steps. Compare the highlighted phrase with the suggested stage. The user confirms the status before it enters the application tracker.",
    decision: "The default interview rule adds 42 points, plus 8 for a subject match. A delivery failure overrides quoted application text when classifying hiring messages. To avoid duplicates on retries, I update each thread by account and Gmail thread ID.",
    verification: "All 20 shared tests and 50 web tests passed locally. Gmail modify and send permissions are requested, and refresh tokens are stored encrypted. The Android bundle built successfully. Live Gmail sync and on-device behavior remain untested.",
    highlights: ["Next.js", "Supabase"],
    availability: "Sample demo",
    flow: ["Gmail threads", "Normalize messages", "Score & classify", "Review in tracker"],
    testCommand: "npm ci && npm run test:shared && npm run test:access",
    sources: [
      ["Scoring rules", "packages/shared/src/priority.ts"],
      ["Hiring signals", "packages/shared/src/hiring.ts"],
      ["Thread sync", "apps/web/src/lib/sync-engine.ts"],
      ["Engine tests", "packages/shared/src/__tests__/engine.test.ts"],
    ],
  },
  {
    placement: "supporting",
    slug: "hostel-manager",
    cover: "/images/covers/hostel-manager.png",
    title: "Hostel Manager",
    summary: "Keeps bed assignments, complaints, notices and rent records in one place, with separate access for students and administrators.",
    stack: ["TypeScript", "Node.js", "Turso/libSQL", "Vercel"],
    repository: "https://github.com/singhanurag0317-bit/Hostel-Manager",
    website: "https://hostel-manager-chi.vercel.app/",
    access: "Invite only. Tracks rent status without processing payments.",
    siteLabel: "Invite-only sign in",
    screenshots: [
      {
        src: "/images/projects/hostel-workflow.png", width: 1470, height: 876,
        alt: "Student dashboard showing room R-10, bed 1 and a resolved desk light complaint",
        caption: "Local sandbox with fictional data. Alice can see her bed assignment and the repair update.",
      },
      {
        src: "/images/projects/hostel-reply.png", width: 1296, height: 411,
        alt: "Administrator replying to a broken desk light complaint and setting its status to Resolved",
        caption: "In the local sandbox, the administrator selects the complaint, updates its status and replies.",
      },
    ],
    contribution: "I built a shared record of bed assignments, complaints, notices and rent status. Students need access to their own records while administrators manage the whole hostel.",
    workflow: "An administrator assigns a bed. A student reports a broken light and sees the reply after the repair. The local walkthrough uses fictional records and SQLite.",
    decision: "The first prototype stored records in the browser. The hosted app checks an eight-hour session, role and record ownership on the server. A unique bed reference lets the database reject conflicting assignments even if both requests initially see a vacancy.",
    verification: "Two simultaneous assignments for one bed produced one success and one conflict in local libSQL. Persistence and student isolation also passed locally. Hosted Turso concurrency remains unverified.",
    highlights: ["Node.js", "Turso/libSQL"],
    availability: "Invite-only",
    walkthrough: "1:03",
    flow: ["Room", "Many beds", "One student per bed", "Student complaints"],
    testCommand: "npm ci && node --test PROJECT/persistent-preview/app.test.mjs PROJECT/hosted-release/application.test.mjs",
    sources: [
      ["Hosted schema", "PROJECT/hosted-release/schema.mjs"],
      ["Access checks", "PROJECT/hosted-release/application.mjs"],
      ["Sandbox test", "PROJECT/persistent-preview/app.test.mjs"],
      ["Walkthrough", "docs/hostel-manager-walkthrough.md"],
    ],
  },
  {
    placement: "supporting",
    slug: "devconnect",
    cover: "/images/covers/devconnect.png",
    title: "DevConnect",
    summary: "Helps developers share engineering notes, match with projects by skill and availability, and manage join requests.",
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "EJS"],
    repository: "https://github.com/singhanurag0317-bit/DevConnect",
    access: "The walkthrough uses fictional data. Saving projects requires MongoDB.",
    screenshots: [
      {
        src: "/images/projects/matching-preview.webp", width: 1366, height: 1633,
        alt: "Matching board with fictional teams and a breakdown of a suggested match",
        caption: "The local matching board explains how each team fits the selected preferences.",
      },
      {
        src: "/images/projects/dashboard.webp", width: 1320, height: 860,
        alt: "Fictional developer dashboard with an engineering note about feed pagination",
        caption: "The dashboard brings a developer’s posts and writing tools together.",
      },
    ],
    contribution: "I built a place to publish engineering notes and recruit collaborators. Finding someone with the right skills is only part of the problem. They also need time for the project.",
    workflow: "The score is 100 × the weighted sum of available factors divided by their active weights. Skills carry 70, role 20 and hours 10. For Campus atlas, one of two skills, the right role and two of four hours earn 35 + 20 + 5 = 60%.",
    decision: "Blank hours remove that factor. Zero hours keep it at zero points. An owner can accept or decline a pending request. A conditional MongoDB update checks ownership, status and available places together. Indexes support recent, owner and applicant views.",
    verification: "All 13 local tests passed. In a separate MongoDB integration test, two simultaneous approvals competed for the last place. Only one request was accepted. These checks ran locally. There is no hosted demo.",
    highlights: ["Express", "MongoDB", "EJS"],
    availability: "Local demo",
    walkthrough: "0:36",
    flow: ["Preferences", "Express route", "Weighted ranking", "EJS results"],
    testCommand: "npm ci && npm test",
    sources: [
      ["Ranking algorithm", "services/matchingService.js"],
      ["Request updates", "routes/projects.js"],
      ["Indexes", "models/Project.js"],
      ["Matching tests", "tests/matching.test.js"],
      ["MongoDB tests", "tests/projects.test.js"],
    ],
  },
  {
    placement: "supporting",
    slug: "noctratech",
    cover: "/images/covers/noctratech.png",
    title: "NoctraTech",
    summary: "A company website that presents services and routes validated project enquiries to the business inbox.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    repository: "https://github.com/singhanurag0317-bit/noctratech-web",
    website: "https://noctratech.me/",
    access: "The source links point to my fork of technoctra/noctratech-web.",
    siteLabel: "Visit website",
    screenshots: [
      {
        src: "/images/projects/noctra.png", width: 1366, height: 850,
        alt: "NoctraTech homepage with a consultation link and main navigation",
        caption: "The homepage gives visitors a direct route to a consultation.",
      },
      {
        src: "/images/projects/services.png", width: 1366, height: 850,
        alt: "NoctraTech services page with technical architecture, engineering and design offerings",
        caption: "The Services page helps visitors narrow down what they need before making an enquiry.",
      },
    ],
    contribution: "As founder, I developed the entire NoctraTech website in December 2025. I built the service pages and the enquiry flow so visitors could describe a project directly.",
    workflow: "A visitor enters a name, email, business and project description. The server trims the fields, checks the address and sends the message to the company inbox with the visitor as the reply address.",
    decision: "The server reads mail credentials from the environment. It returns 400 for incomplete or invalid input, 503 for missing configuration and 502 for transport failure. The route has no built-in rate limiter.",
    verification: "Local checks covered invalid input, missing configuration and mail rejection. A test SMTP server received the valid enquiry with the correct reply address. Delivery to the company inbox remains unverified.",
    highlights: ["Next.js", "TypeScript"],
    availability: "Website",
    flow: ["Enquiry form", "Next.js route", "Validate fields", "Mail transport"],
    testCommand: "node tests/enquiry.mjs ../noctratech-web",
    sources: [
      ["Enquiry route", "src/app/api/send-mail/route.ts"],
      ["Mobile contact form PR", "https://github.com/singhanurag0317-bit/noctratech-web/pull/2"],
    ],
  },
];

export function publishedProjects(): Project[] {
  return flagship.status === "ready" ? [flagship.project, ...supportingProjects] : supportingProjects;
}
