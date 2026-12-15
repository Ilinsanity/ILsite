// All the text shown in the About / Work / Projects / Contact sections,
// taken from the resume (Resume_1215.pdf). Entries marked TODO still need a real value.

export const profile = {
  name: "Issac Lin",
  role: "Software Engineer",
  level: 1, // TODO: shown as "Lv" on the status screen (years coding, age, anything)
  portrait: "/images/capy.jpeg",
  bio: "Software engineer at 321DataPro, building full-stack web apps for clients and turning Figma designs into pixel-accurate, responsive sites. York University CS grad. On the side I make small web games. The latest, Rank Everything Blind, has 300+ player submissions.",
  // Social-stat style bars. rank is 1-6, rankName is the label shown beside it.
  // Self-assessed: adjust to taste.
  stats: [
    { label: "Frontend", rank: 5, rankName: "Expert" },
    { label: "Full-Stack", rank: 4, rankName: "Skilled" },
    { label: "Design", rank: 4, rankName: "Pixel-Perfect" },
  ],
  skills: {
    Languages: ["Java", "JavaScript", "TypeScript", "HTML/CSS", "Python", "SQL"],
    Frameworks: ["React", "Node.js", "Vue.js", "Next.js", "Material-UI", "Tailwind CSS"],
    Tools: ["Git", "VS Code", "Visual Studio", "Eclipse", "Firebase", "WordPress"],
  } as Record<string, string[]>,
};

export type Job = {
  company: string;
  role: string;
  period: string;
  location: string;
  current: boolean;
  points: string[];
};

// Newest first. Education sits here as a "cleared" entry.
export const jobs: Job[] = [
  {
    company: "321DataPro Inc.",
    role: "Software Engineer",
    period: "July 2025 - Present",
    location: "Mississauga, ON",
    current: true,
    points: [
      "Implemented pixel-accurate, responsive landing pages by translating Figma designs into production-ready code.",
      "Developed full-stack web applications for clients, handling front-end, backend, and database integration.",
      "Optimized applications for performance, accessibility, and cross-browser compatibility.",
      "Collaborated with designers and clients to deliver features aligned with design and business requirements.",
    ],
  },
  {
    company: "York University",
    role: "B.Sc. Computer Science",
    period: "Graduated Dec 2024",
    location: "Toronto, ON",
    current: false,
    points: [],
  },
];

export type Project = {
  name: string;
  date?: string;
  summary: string;
  points: string[];
  tags: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    name: "Rank Everything Blind",
    date: "Apr 2026",
    summary: "A daily game where strangers rank random things without knowing what comes next.",
    points: [
      "Responsive UI and gameplay systems built with React, TypeScript, Tailwind CSS and Supabase.",
      "300+ user submissions through daily ranking challenges.",
    ],
    tags: ["Next.js", "React", "TypeScript", "Tailwind", "Supabase"],
    links: [], // TODO: add the live / repo URL
  },
  {
    name: "Colour Blind",
    date: "Jan 2024",
    summary: "A timed web game that challenges players to tell apart near-identical colour shades.",
    points: [
      "Firebase Firestore stores usernames and high scores.",
      "Real-time leaderboard with live queries and dynamic sorting.",
      "Hooks and component architecture for state; responsive, accessible Tailwind UI.",
    ],
    tags: ["React", "JavaScript", "Firebase", "Tailwind"],
    links: [], // TODO
  },
  {
    name: "MySpotifyStats",
    date: "Feb 2023",
    summary: "A dashboard on the Spotify Web API showing your top tracks, top artists and what's playing now.",
    points: [
      "Parses API JSON into a structured, real-time view in React.",
      "Responsive Tailwind UI that works across devices.",
    ],
    tags: ["React", "Spotify API", "Tailwind"],
    links: [], // TODO
  },
  {
    name: "ILsite",
    summary:
      "This portfolio. Built with React, Vite and Tailwind, with anime.js driving menus styled after Persona 3 Reload.",
    points: [],
    tags: ["React", "TypeScript", "Tailwind", "anime.js"],
    links: [{ label: "GitHub", href: "https://github.com/Ilinsanity" }], // TODO: point at the repo itself
  },
];

// href is what opens on click / Enter. Phone number left off on purpose.
export const contacts = [
  { label: "Email", value: "issac.f.lin@gmail.com", href: "mailto:issac.f.lin@gmail.com" },
  { label: "GitHub", value: "github.com/Ilinsanity", href: "https://github.com/Ilinsanity" },
  { label: "LinkedIn", value: "linkedin.com/in/issaclin", href: "https://www.linkedin.com/in/issaclin" },
];
