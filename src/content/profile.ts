export type Pdf = `/documents/${string}.pdf`;
export type Artwork = { src: `/images/${string}`; alt: string; width: number; height: number };

export const profile = {
  name: "Anurag Singh",
  location: "Agra, India",
  role: "Full-stack developer",
  intro: "Computer science undergraduate at GLA University. I build practical web applications and care about the details.",
  about: "I’m from Agra, India. Before I start building, I like to ask what someone is trying to do and where they get stuck.",
  philosophy: "When something goes wrong, I stay calm and work through it one step at a time. I enjoy seeing an idea take shape, then going back through the details to make it easier to use.",
  interests: "I play cricket at college, go to the gym and run. I also enjoy travelling.",
  email: "singhanurag0317@gmail.com",
  social: {
    GitHub: "https://github.com/singhanurag0317-bit",
    LinkedIn: "https://www.linkedin.com/in/anurag-singh-121733238/",
  },
  portrait: null as Artwork | null,
  resume: "/documents/anurag-singh-resume.pdf" as Pdf,
};

export const journey: {title: string; detail: string; date?: string}[] = [
  {title: "GLA University, Mathura", detail: "B.Tech in Computer Science and Engineering (Core)", date: "2024–2028 (expected)"},
  {title: "NoctraTech", detail: "Founder. I built the company website and its enquiry workflow."},
  {title: "GirlScript Summer of Code (GSSoC)", detail: "Open-source contributor", date: "2026"},
];

export const skills = {
  Frontend: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS"],
  "Backend and data": ["Node.js", "Express.js", "REST APIs", "Authentication and authorization", "MongoDB", "Mongoose", "SQL"],
  "Engineering and tools": ["Git", "GitHub", "Docker", "Vercel", "Java", "Linux and terminal", "Testing fundamentals", "DSA practice"],
  "Currently exploring": ["TypeScript", "PostgreSQL", "Prisma"],
};
