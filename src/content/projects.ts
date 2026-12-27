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
  decisionTitle: string;
  decision: string;
  workflow: string;
  verification: string;
  flow: string[];
  sources: [string, string][];
  testCommand: string;
  walkthrough?: string;
  siteLabel?: string;
};

export type SupportingProject = Project & { placement: "supporting"; cover: string; highlights: string[]; engineering: string; availability: string };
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
    slug: "devconnect",
    engineering: "One MongoDB update prevents two approvals for the last spot.",
    cover: "/images/covers/devconnect.png",
    title: "DevConnect",
    summary: "Helps developers share engineering notes, match with projects by skill and availability, and manage join requests.",
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "EJS"],
    repository: "https://github.com/singhanurag0317-bit/DevConnect",
    website: "https://devconnect-1y5l.onrender.com/projects/demo",
    siteLabel: "Try matching",
    access: "Explore fictional teams without signing in.",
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
    contribution: "I built DevConnect to help developers find teammates. The matching board shows how skills, preferred role and weekly availability affect each recommendation.",
    workflow: "Try changing only your available hours. In the Campus atlas example, matching one of two skills earns 35 points, the right role adds 20 and two of four hours add 5. That gives a 60% match. Leaving hours blank removes that factor from the calculation.",
    decisionTitle: "The last open spot",
    decision: "Two applicants might be approved at the same time. I combined the ownership, pending request and capacity checks in one MongoDB update. Once the last place is filled, the second approval can’t claim it.",
    verification: "I tested two simultaneous approvals for the last spot against a local MongoDB database. One succeeded and the other returned a conflict. The public demo lets you explore rankings with fictional teams. Joining a team requires an account.",
    highlights: ["Express", "MongoDB", "EJS"],
    availability: "Interactive demo",
    walkthrough: "0:36",
    flow: ["Preferences", "Express route", "Weighted ranking", "EJS results"],
    testCommand: "npm ci && npm test",
    sources: [
      ["Scoring example", "docs/MATCHING.md"],
      ["Ranking algorithm", "services/matchingService.js"],
      ["Request updates", "routes/projects.js"],
      ["Indexes", "models/Project.js"],
      ["Matching tests", "tests/matching.test.js"],
      ["MongoDB tests", "tests/projects.test.js"],
    ],
  },
  {
    placement: "supporting",
    slug: "mailpulse",
    engineering: "Sync retries update the same Gmail thread without duplicating it.",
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
    contribution: "I built MailPulse to help job seekers find interviews and deadlines across Gmail accounts. Each suggestion shows the words that triggered it.",
    workflow: "Open Next steps in the sample inbox and compare an application receipt with a bounced email. You can review the original message before confirming a status in the application tracker.",
    decisionTitle: "When a receipt bounces",
    decision: "A delivery failure can quote the entire application. I check for delivery failures first so the quoted text can’t turn a bounce into a confirmation. During sync, I use the account and Gmail thread ID together so a retry updates the same record.",
    verification: "Local tests covered message scoring and access controls. The sample inbox uses fictional mail, so it can’t verify live Gmail sync. The Android build still needs testing on a device.",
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
    engineering: "A unique SQL constraint keeps two students from sharing one bed.",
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
    contribution: "I built separate views for students and hostel staff. Staff can assign beds and handle repairs across the hostel. Students can check their own room and follow up on complaints.",
    workflow: "In the walkthrough, Alice reports a broken desk light. An administrator marks the repair as resolved, and Alice sees the reply beside her complaint.",
    decisionTitle: "One bed, one student",
    decision: "Two administrators can see the same vacancy before either saves. I moved assignments from browser storage to a shared database and made the bed reference unique. The server also checks each user’s session, role and access to the requested record.",
    verification: "In a local libSQL test, two simultaneous requests for the same bed produced one assignment and one conflict. I also checked that students could only read their own records and that updates persisted. I haven’t repeated the concurrency test on hosted Turso.",
    highlights: ["Node.js", "Turso/libSQL"],
    availability: "Invite-only",
    walkthrough: "1:03",
    flow: ["Room", "Many beds", "One student per bed", "Student complaints"],
    testCommand: "npm ci && node --test PROJECT/persistent-preview/app.test.mjs PROJECT/hosted-release/application.test.mjs",
    sources: [
      ["Hosted schema", "PROJECT/hosted-release/schema.mjs"],
      ["Access checks", "PROJECT/hosted-release/application.mjs"],
      ["Role and conflict tests", "PROJECT/hosted-release/application.test.mjs"],
      ["Sandbox test", "PROJECT/persistent-preview/app.test.mjs"],
      ["Walkthrough", "docs/hostel-manager-walkthrough.md"],
    ],
  },
  {
    placement: "supporting",
    slug: "noctratech",
    engineering: "Server-side validation keeps invalid enquiries out of the inbox.",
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
    contribution: "I founded NoctraTech and built its website in December 2025. I designed the service pages and enquiry form so visitors could describe a project and the team could reply directly.",
    workflow: "A visitor enters their name, email, business and project brief. A Next.js route trims the fields and checks the email address before sending the enquiry to the business inbox.",
    decisionTitle: "Replying to the visitor",
    decision: "I used the company’s mail account to send each enquiry and set the visitor’s address as the reply destination. This keeps mail credentials on the server and lets the team reply from its inbox.",
    verification: "I checked invalid input, missing configuration and rejected messages locally. A test mail server received a valid enquiry with the correct reply address. Delivery to the business inbox remains unverified.",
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
