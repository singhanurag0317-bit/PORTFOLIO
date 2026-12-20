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
  evidence: string;
  siteLabel?: string;
};

export type SupportingProject = Project & { placement: "supporting"; cover: string };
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
    summary: "Brings multiple Gmail inboxes together and uses explicit rules to flag hiring emails, applications and deadlines.",
    stack: ["Next.js", "TypeScript", "Supabase", "Gmail API", "Expo"],
    repository: "https://github.com/singhanurag0317-bit/mailpulse",
    website: "https://mailpulse-omega.vercel.app/demo",
    access: "Single-owner dashboard. The sample inbox uses fictional messages.",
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
    workflow: "An interview invitation can suggest a next step. The reader sees the phrase that triggered it, opens the original email and decides whether to update the application tracker.",
    decision: "The shared TypeScript package scores mail and extracts dates. A delivery failure takes priority over a quoted application, so a bounced submission doesn’t look like a successful one.",
    verification: "The repository includes scoring tests. English phrase matching can miss context, and live Gmail and Android integrations remain unverified.",
    evidence: "/#try-the-sample-inbox-no-account-needed",
  },
  {
    placement: "supporting",
    slug: "hostel-manager",
    cover: "/images/covers/hostel-manager.png",
    title: "Hostel Manager",
    summary: "Coordinates room and bed assignments, complaints, notices and rent status.",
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
    workflow: "An administrator assigns a bed. The student can then report a faulty light, and the administrator’s reply and resolution appear in the student’s account.",
    decision: "The hosted version moved beyond the original browser-local prototype. A Vercel Function checks sessions, roles and ownership. Turso enforces one student per bed, even when two people try to assign it.",
    verification: "The documented integration test uses fictional records to check conflicting assignments, persistence, complaint resolution and isolation between students.",
    evidence: "/blob/main/docs/hostel-manager-walkthrough.md",
  },
  {
    placement: "supporting",
    slug: "devconnect",
    cover: "/images/covers/devconnect.png",
    title: "DevConnect",
    summary: "Developers can share engineering notes, find teammates by skill and availability, and review requests to join a project.",
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "EJS"],
    repository: "https://github.com/singhanurag0317-bit/DevConnect",
    access: "Local demo. Requires Node.js and MongoDB.",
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
    workflow: "A developer compares a brief with their skills, role and available hours, then requests a spot. The owner reviews the request and decides whether to accept it.",
    decision: "The ranking uses only preferences both sides supply. Leaving weekly hours blank has a different effect from entering zero. MongoDB checks ownership, request status and remaining capacity in one update.",
    verification: "The repository includes project integration tests that require MongoDB. The local demo uses fictional teams. Its fit score explains the ranking and cannot predict whether someone will join.",
    evidence: "/blob/main/docs/MATCHING.md",
  },
  {
    placement: "supporting",
    slug: "noctratech",
    cover: "/images/covers/noctratech.png",
    title: "NoctraTech",
    summary: "As founder, I built the company website and its server-side enquiry workflow.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    repository: "https://github.com/singhanurag0317-bit/noctratech-web",
    website: "https://noctratech.me/",
    access: "Code links to my fork of technoctra/noctratech-web.",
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
    contribution: "As founder, I wanted visitors to understand what NoctraTech offers and have a direct way to describe a project. I built the site and its enquiry workflow.",
    workflow: "Visitors can explore services and work before sending their name, email, business name and a project description through the enquiry form.",
    decision: "The Next.js homepage combines reusable hero and contact sections. A server-side route validates the enquiry and handles email delivery, keeping mail configuration out of the browser.",
    verification: "The public homepage and the mail route source were reviewed. No enquiry was submitted, so delivery remains unverified.",
    evidence: "/blob/main/src/app/api/send-mail/route.ts",
  },
];

export function publishedProjects(): Project[] {
  return flagship.status === "ready" ? [flagship.project, ...supportingProjects] : supportingProjects;
}
