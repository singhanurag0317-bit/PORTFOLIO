export type Pdf = `/documents/${string}.pdf`;
export type Artwork = { src: `/images/${string}`; alt: string; width: number; height: number };

export const profile = {
  name: "Anurag Singh",
  location: "Agra, India",
  role: "Full-stack developer",
  intro: "Computer science undergraduate at GLA University. I build practical web applications and care about the details.",
  about: "I’m from Agra, India. Before I start building, I like to ask what someone is trying to do and where they get stuck.",
  philosophy: "When something goes wrong, I stay calm and work through it one step at a time. For Hostel Manager, that meant asking what happens if two people assign the same bed at once. A database constraint keeps the second assignment from going through.",
  interests: "I play cricket at college, go to the gym and run. I also enjoy travelling.",
  email: "singhanurag0317@gmail.com",
  social: {
    GitHub: "https://github.com/singhanurag0317-bit",
    LeetCode: "https://leetcode.com/u/Anurag151206/",
    LinkedIn: "https://www.linkedin.com/in/anurag-singh-121733238/",
    X: "https://x.com/Anurag_jadon15",
    Instagram: "https://www.instagram.com/anurag_jadon15/",
  },
  portrait: { src: "/images/portrait/anurag.jpg", alt: "Anurag Singh", width: 1254, height: 1254 } satisfies Artwork,
  resume: "/documents/anurag-singh-resume.pdf" as Pdf,
};

export const journey: {title: string; detail: string; date?: string}[] = [
  {title: "GLA University, Mathura", detail: "B.Tech in Computer Science and Engineering (Core)", date: "2024–2028 (expected)"},
  {title: "NoctraTech", date: "December 2025", detail: "Founder. I developed the entire website, including the enquiry workflow."},
  {title: "GirlScript Summer of Code (GSSoC)", detail: "Open-source contributor", date: "2026"},
];

export const skills = {
  Frontend: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS"],
  "Backend and data": ["Node.js", "Express.js", "REST APIs", "Authentication and authorization", "MongoDB", "Mongoose", "SQL"],
  "Engineering and tools": ["Git", "GitHub", "Docker", "Vercel", "Linux and terminal", "Testing fundamentals"],
  "Programming practice": ["Java", "Data structures and algorithms"],
  "Currently exploring": ["TypeScript", "PostgreSQL", "Prisma"],
};
