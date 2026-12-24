export const email = "dannyiked@gmail.com";

export type Project = {
  id: string;
  name: string;
  category: string;
  image: string;
  url: string;
  inDevelopment?: boolean;
  heading: string;
  story: string[];
  tools: string[];
};

export const projects: Project[] = [
  {
    id: "adire",
    name: "AdirEssence",
    category: "Adire clothing store",
    image: "/work/adire.webp",
    url: "https://www.adiressence.store/",
    heading: "Choosing fabric online",
    story: [
      "Adire is all about the cloth. I built a storefront where shoppers can see the colours in photographs, pick a size and save pieces to a wishlist before checking out.",
      "I connected the catalogue to Sanity and built server-side checks for price, size and stock before Paystack takes payment. Clerk handles customer accounts.",
      "Shoppers can turn the garments with a swipe or ask a Groq-powered assistant for help. The 3D interactions also respect reduced-motion settings.",
    ],
    tools: ["Next.js", "TypeScript", "Sanity", "Clerk", "Paystack", "Three.js", "GSAP"],
  },
  {
    id: "rentral",
    name: "Rentral",
    category: "Lagos rental marketplace",
    image: "/work/rentral.webp",
    url: "https://rentral.vercel.app/",
    inDevelopment: true,
    heading: "One search for a stay, a car or a boat",
    story: [
      "I’m building a marketplace for renters in Lagos. The live preview lets you switch between homes, cars and boats and search by location.",
      "The work spans identity checks, listing reviews, payments and location-based check-in. I’m using PostgreSQL with PostGIS for location data and Prisma for the booking records.",
    ],
    tools: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "PostGIS", "Prisma"],
  },
  {
    id: "jobappli",
    name: "Jobappli",
    category: "Job search & application tracking",
    image: "/work/jobappli.webp",
    url: "https://jobappli-umber.vercel.app/",
    heading: "From finding a role to tracking an application",
    story: [
      "I built Jobappli to bring job listings from several sources into one search. You can upload a CV to find roles that match your skills, filter by location and posting date, or add a job you found elsewhere.",
      "Saved roles and applications have separate views, so it’s easy to pick up a search where you left off. You can also filter for positions that accept applications by email.",
    ],
    tools: ["CV matching", "Job search", "Saved roles", "Application tracking"],
  },
  {
    id: "trinity",
    name: "Trinity Attend",
    category: "Student attendance tracker",
    image: "/work/trinity.webp",
    url: "https://trinity-attend.vercel.app/",
    heading: "A digital register for university classes",
    story: [
      "I built an attendance tracker for Trinity University. Students can sign in to a class with a QR code and lecturers can review attendance records.",
      "The Next.js interface connects to a Node.js backend. I used Prisma to model and query attendance records in a Neon PostgreSQL database.",
    ],
    tools: ["Next.js", "Node.js", "Neon PostgreSQL", "Prisma"],
  },
];

export const experience = [
  {
    company: "Freelance & startups",
    art: "build",
    role: "Full-stack developer",
    dates: "2019 – Present",
    description: "I work with founders to turn requirements into reusable React components, Node.js APIs and database workflows. I also connect third-party services and resolve issues after launch.",
  },
  {
    company: "AdirEssence",
    art: "fashion",
    role: "Graphic designer",
    dates: "Mar 2025 – Present",
    description: "I design brand visuals and campaign materials for a fashion label, keeping colour, type and layout consistent across promotions.",
  },
  {
    company: "Byaxiom Solutions",
    art: "web",
    role: "Web developer",
    dates: "Jan – Oct 2025",
    description: "I built responsive interfaces with React and Next.js, refactored shared components and worked with the team to fix bugs in client applications.",
  },
  {
    company: "SKLD",
    art: "data",
    role: "Data entry & analysis",
    dates: "Aug 2023 – Dec 2024",
    description: "I cleaned procurement data and prepared reports that helped the team analyse its supply chain.",
  },
  {
    company: "Empraze Media",
    art: "design",
    role: "Graphic designer",
    dates: "Jun 2022 – Jun 2023",
    description: "I worked with the marketing team on brand identities, campaign graphics and promotional materials.",
  },
];

export const toolkit = [
  { title: "Front end", tools: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Three.js"] },
  { title: "Back end", tools: ["Node.js", "Express", "REST APIs", "PostgreSQL", "MongoDB", "Prisma"] },
  { title: "Design & video", tools: ["Illustrator", "Photoshop", "Canva", "CapCut"] },
  { title: "Tools & testing", tools: ["Excel", "Git", "Vercel", "Supabase", "Playwright", "Unit testing"] },
] as const;

export type Tool = (typeof toolkit)[number]["tools"][number];

const featured: Tool[] = ["Excel", "CapCut", "React", "MongoDB", "Three.js"];
export const tools = [
  ...featured,
  ...toolkit.flatMap(({ tools }) => [...tools]).filter(tool => !featured.includes(tool)),
];
