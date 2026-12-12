/**
 * All personal data for the site lives here. Edit this file to change links,
 * text and projects everywhere (2D site, 3D room drawers and footer).
 * The chatbot reads src/data/knowledge.md, so update that too if facts change.
 */

// ─── EDIT THESE ────────────────────────────────────────────────────────────────
export const EMAIL = "saipranav.yellaram@gmail.com"; // ← your contact email
export const LINKEDIN_URL = "https://www.linkedin.com/in/sai-pranav-/";
export const RESUME_URL = "/resume.pdf"; // ← drop your resume at public/resume.pdf
// ───────────────────────────────────────────────────────────────────────────────

export const GITHUB_USER = "saipranav-2805";
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
export const BOOKING_URL = `mailto:${EMAIL}?subject=${encodeURIComponent("Let's chat")}`;

export const profile = {
  name: "Sai Pranav Yellaram",
  brand: "pranav",
  wordmark: "saipranav",
  copyrightYear: 2026,
  headline: "Backend Engineer • Full-Stack Developer • Applied AI Systems",
  // Hero statement. Words wrapped in *asterisks* render in the italic display face.
  heroStatement:
    "I build web apps with a strong *backend*: live-updating platforms, AI tools that explain their answers, and tests that keep them *honest*.",
  shortBio:
    "Final-year CS undergrad who builds web apps with a strong backend: live-updating platforms, AI tools that explain their answers, and tests that keep them honest.",
  location: {
    city: "Vadodara",
    region: "Gujarat, India",
    lat: 22.3072,
    lng: 73.1812,
    timeZone: "Asia/Kolkata",
    tzLabel: "IST",
  },
  availability:
    "Open to software engineering and AI engineering roles and internships. Email is the best way to reach me.",
  education: {
    school: "VIT-AP University (Vellore Institute of Technology, Amaravati)",
    degree: "B.Tech in Computer Science & Engineering",
    detail: "Final year · CGPA 8.79/10 · Expected 2027",
    coursework:
      "Data Structures & Algorithms, OOP, Operating Systems, DBMS, Computer Networks, System Design Fundamentals",
  },
  certifications: [
    { name: "Oracle Certified Foundations Associate — Java", issuer: "Oracle", year: "July 2026" },
    { name: "AWS Skill Badges — Cloud Architecting, CloudFormation", issuer: "Amazon Web Services", year: "" },
  ],
  achievements: ["Solved 250+ data structures and algorithms problems on LeetCode"],
  hobbies: [
    { name: "Football · Real Madrid", note: "Playing on weekends, and never missing a Madrid night. Hala Madrid." },
    { name: "Marvel & Nolan", note: "Superhero marathons, and sci-fi that bends time and space." },
    { name: "Gaming", note: "A controller always within reach of the keyboard." },
    { name: "Lo-fi & guitar", note: "Lo-fi on while I code; an acoustic guitar for the breaks." },
    { name: "Hardware tinkering", note: "Raspberry Pi side projects and small electronics." },
  ],
} as const;

export const socials = [
  { label: "GitHub", href: GITHUB_URL },
  { label: "LinkedIn", href: LINKEDIN_URL },
  { label: "Email", href: `mailto:${EMAIL}` },
  { label: "Resume", href: RESUME_URL },
] as const;

/** Mirrors the "Technical Skills" block of the résumé. Only list what the projects really use. */
export const techStack = {
  Languages: ["Java", "Python", "TypeScript", "JavaScript", "SQL"],
  "Backend & Web": ["Node.js", "Express.js", "FastAPI", "REST APIs", "JWT", "React"],
  AI: ["RAG", "LangGraph", "Prompt Engineering", "Pydantic"],
  "Databases & Tools": ["MongoDB", "SQLite", "Docker", "Git", "GitHub Actions (CI/CD)", "pytest", "Claude Code"],
} as const;

export const capabilities = [
  {
    title: "Backend & API Engineering",
    description:
      "REST APIs in Node.js/Express and FastAPI, with JWT authentication, email-code sign-in, rate limiting, and MongoDB queries that find the nearest donors.",
    icon: "server",
  },
  {
    title: "Applied AI Systems",
    description:
      "LLM and RAG features with guard rails: answers come from retrieved text, model replies are checked against a fixed format, and final decisions are made in code.",
    icon: "brain",
  },
  {
    title: "Full-Stack Web Apps",
    description:
      "React and TypeScript front ends on Express and MongoDB, with pages that update live without a refresh.",
    icon: "layout",
  },
  {
    title: "Testing & Evaluation",
    description:
      "Automated tests that run on every push (pytest and Vitest in GitHub Actions), plus small benchmarks for speed, cost and fairness.",
    icon: "cpu",
  },
] as const;

export type Project = {
  index: string;
  title: string;
  tagline: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links: { label: string; href: string }[];
  /** Headline number shown on the work row. Must restate a fact from `proof`. */
  metric?: { value: string; label: string };
  /** Problem → Architecture → Verified metric, the order the expanded card reads in. */
  problem: string;
  decision: string;
  architecture: string;
  proof: { value: string; label: string; detail: string; source: string };
  /** Health URL of a free-tier backend (Render spins these down when idle); pinged quietly so demos are warm. */
  wake?: string;
};

export const projects: Project[] = [
  {
    index: "01",
    metric: { value: "25/25", label: "benchmark labels matched" },
    title: "HireLens — Explainable AI Resume Screener",
    tagline: "Explainable LLM candidate screening",
    summary:
      "Scores a resume against a job description and explains the matched skills, missing skills and shortlist decision.",
    problem: "An LLM shortlist is useless to a recruiter if it can't explain itself, or if it can be swayed by who the candidate is.",
    decision: "The AI scores, but code makes the final call",
    architecture:
      "A FastAPI service reads the resume, asks the Gemini API to pull out the details and score them, and checks every reply against a fixed format with Pydantic. Code, not the model, decides the shortlist from the score. Blind mode removes name and contact details before anything is sent to the model.",
    proof: {
      value: "25/25",
      label: "shortlist labels matched in a small synthetic benchmark",
      detail: "2.5 s median latency · about $1.70 per 1,000 resumes · 70+ pytest tests in CI",
      source: "HireLens benchmark",
    },
    highlights: [
      "Every model reply is checked against a fixed format; the final decision is made in code",
      "Blind mode removes name and contact details before any model call",
      "Matched all 25 shortlist labels in a synthetic benchmark at 2.5 s median latency and about $1.70 per 1,000 resumes",
      "The benchmark caught a bias against overqualified candidates, fixed in the prompt; 70+ pytest tests run in CI",
    ],
    stack: ["Python", "FastAPI", "Gemini API", "Pydantic", "SQLite", "pytest"],
    links: [
      { label: "Live demo", href: "https://smart-resume-screener-1-363b.onrender.com" },
      { label: "GitHub", href: "https://github.com/saipranav-2805/hirelens" },
    ],
    wake: "https://smart-resume-screener-1-363b.onrender.com/health",
  },
  {
    index: "02",
    metric: { value: "312 ms", label: "search · 100k test donors" },
    title: "RaktSetu — Emergency Blood Donor Matching",
    tagline: "Emergency blood-donor matching",
    summary:
      "Emails compatible donors nearby first, widens the search from 5 to 50 km, and shows the requester who accepted, live.",
    problem: "In an emergency, compatible donors nearby have to be found in seconds, and no request should confirm more donors than the units it needs.",
    decision: "One database update books a donor, so a request can't be overfilled",
    architecture:
      "An Express API asks MongoDB for eligible donors near the hospital and ranks them on 5 factors. Email alerts go out in circles that widen from 5 to 50 km. Each acceptance is a single atomic MongoDB update, so extra donors go to a waitlist, and the requester's page updates live over Server-Sent Events. The public demo uses simulated donors.",
    proof: {
      value: "312 ms",
      label: "to find nearby donors among 100,000 synthetic ones",
      detail: "95 of 100 searches were at least this fast (p95, local benchmark) · 50 people accepting at once for 2 units → exactly 2 confirmed, 48 waitlisted",
      source: "RaktSetu benchmark",
    },
    highlights: [
      "Finds nearby donors among 100,000 synthetic ones in 312 ms p95 (local benchmark) and ranks them on 5 factors",
      "50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48 (atomic MongoDB updates)",
      "Sign-in with a one-time code sent by email, plus rate limiting",
      "Tested with Vitest in a GitHub Actions pipeline",
    ],
    stack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "SSE", "Vitest", "GitHub Actions"],
    links: [
      { label: "Live demo", href: "https://raktsetu-pranav.vercel.app" },
      { label: "GitHub", href: "https://github.com/saipranav-2805/Rakt-Setu" },
    ],
    wake: "https://rakt-setu-6452.onrender.com/health",
  },
  {
    index: "03",
    metric: { value: "0", label: "API keys needed" },
    title: "PDF Chatbot — Question Answering with RAG",
    tagline: "RAG chatbot over your own PDFs",
    summary: "Answers questions about uploaded PDFs with retrieval-augmented generation, using models that run locally.",
    problem: "A general chatbot hasn't read your document, and some documents shouldn't be uploaded to a cloud service.",
    decision: "Split PDFs into small overlapping chunks before searching",
    architecture:
      "Uploaded PDFs are split into overlapping chunks and turned into embeddings by a local model. LangGraph decides whether a question needs the document, fetches the closest chunks, and a local Ollama model answers from them. Adapted from an open-source LangChain template by Mayo Oshin.",
    proof: {
      value: "0",
      label: "API keys needed: the models run on your own machine",
      detail: "1,000-character chunks with a 200-character overlap · 8 chunks fetched per question",
      source: "Project repository",
    },
    highlights: [
      "LangGraph workflow that routes each question: answer directly, or search the PDF first",
      "Fixed wrong answers on long PDFs by splitting documents into overlapping chunks and fetching more of them per question",
    ],
    stack: ["TypeScript", "Next.js", "LangGraph", "RAG", "Ollama"],
    links: [{ label: "GitHub", href: "https://github.com/saipranav-2805/local-pdf-rag-chatbot" }],
  },
  {
    index: "04",
    title: "EventX — Event Management",
    tagline: "Side project: event management app",
    summary: "Side project for creating events, registering attendees and issuing PDF certificates.",
    problem: "Running a college event usually means separate tools for sign-ups, attendance and certificates.",
    decision: "One Express API behind the whole event",
    architecture:
      "A React front end on an Express and MongoDB API. Users sign in with JWT, passwords are hashed with bcrypt, and attendee certificates are generated as PDFs on the server.",
    metric: { value: "22", label: "REST endpoints" },
    proof: {
      value: "22",
      label: "REST endpoints across users, events, registrations and certificates",
      detail: "Early side project, kept here to show where I started with full-stack work",
      source: "EventX repository",
    },
    highlights: ["JWT sign-in with bcrypt password hashing", "PDF certificates generated on the server with pdf-lib"],
    stack: ["React", "Node.js", "Express", "MongoDB", "JWT"],
    links: [
      { label: "Live demo", href: "https://event-x-lime.vercel.app" },
      { label: "GitHub", href: "https://github.com/saipranav-2805/eventX" },
    ],
    wake: "https://eventx-v1vo.onrender.com/",
  },
];

/**
 * Recruiter Snapshot: the "20-second read" that replaces the hero on scroll.
 * Every number here must stay true to the project facts above and knowledge.md.
 */
export const snapshot = {
  kicker: "(002) Snapshot — the 20-second read",
  // *word* renders in the italic display face
  heading: "Backend & applied-AI engineer who *ships* real products — graduating 2027.",
  status: "Open to SWE / AI engineering roles & internships",
  now: [
    { k: "Now", v: "Final-year B.Tech CSE · VIT-AP" },
    { k: "Focus", v: "Backend · full-stack web · applied AI" },
    { k: "Shipped", v: "HireLens · RaktSetu · PDF chatbot" },
  ],
  stats: [
    { value: 8.79, decimals: 2, suffix: "", label: "CGPA / 10", note: "B.Tech CSE · VIT-AP" },
    { value: 312, decimals: 0, suffix: "ms", label: "donor search", note: "100k synthetic donors · p95 · RaktSetu" },
    { value: 25, decimals: 0, suffix: "/25", label: "benchmark labels matched", note: "HireLens · synthetic benchmark" },
    { value: 70, decimals: 0, suffix: "+", label: "automated tests", note: "HireLens" },
  ],
  flagship: ["01", "02", "03"], // project indexes, in display order
} as const;
