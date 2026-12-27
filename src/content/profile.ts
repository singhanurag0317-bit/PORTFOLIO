export type Pdf = `/documents/${string}.pdf`;
export type Artwork = { src: `/images/${string}`; alt: string; width: number; height: number };

export const profile = {
  name: "Anurag Singh",
  location: "Agra, India",
  role: "Full-stack developer",
  intro: "I build thoughtful web applications, with a focus on functionality, reliability and the details that shape the user experience.",
  education: "Computer Science undergraduate at GLA University.",
  about: "I’m a full-stack developer and Computer Science undergraduate based in Agra, India. I enjoy building practical applications and understanding how things work behind the scenes.",
  approach: "I like to understand a problem before jumping into code. I stay calm under pressure, pay attention to the smaller details and find satisfaction in seeing an idea become something useful. I’m always looking for ways to improve, both as a developer and as a problem solver.",
  philosophy: "Understand the problem. Build with purpose. Refine the details.",
  interests: "Away from my desk, you'll usually find me at the gym, playing cricket or going for a run. I also enjoy travelling and exploring new places. Staying active helps me maintain balance and discipline.",
  email: "singhanurag0317@gmail.com",
  social: {
    GitHub: "https://github.com/singhanurag0317-bit",
    LeetCode: "https://leetcode.com/u/Anurag151206/",
    LinkedIn: "https://www.linkedin.com/in/anurag-singh-121733238/",
    X: "https://x.com/Anurag_jadon15",
    Instagram: "https://www.instagram.com/anurag_jadon15/",
  },
  portrait: { src: "/images/portrait/anurag.jpg", alt: "Anurag Singh", width: 1254, height: 1254 } satisfies Artwork,
  resume: "/documents/anurag-singh-resume-d5deb93d.pdf" as Pdf,
};

export const journey: {title: string; detail: string; date?: string}[] = [
  {title: "GLA University, Mathura", detail: "B.Tech in Computer Science and Engineering (Core)", date: "2024–2028 (expected)"},
  {title: "NoctraTech", date: "December 2025", detail: "As founder, I built the website from end to end. I chose to validate enquiries and send email on the server so mail credentials stay private."},
  {title: "GirlScript Summer of Code (GSSoC)", detail: "Open-source contributor", date: "2026"},
];

export const skills = {
  Frontend: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS"],
  Backend: ["Node.js", "Express.js", "REST APIs", "Authentication and authorization"],
  Databases: ["MongoDB", "Mongoose", "SQL"],
  "Engineering and tools": ["Git", "GitHub", "Docker", "Vercel", "Linux and terminal", "Testing fundamentals"],
  Programming: ["Java", "TypeScript", "Data structures and algorithms"],
};

export const currently = {
  Building: "A real-time collaboration platform that helps students study together remotely through private rooms and shared learning tools.",
  Learning: "TypeScript, PostgreSQL and Prisma.",
  Practising: "Data structures and algorithms in Java.",
  Exploring: "How to design reliable backend systems.",
};
