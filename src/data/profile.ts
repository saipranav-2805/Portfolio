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
    "I build *backend-heavy* products — real-time platforms, LLM pipelines with strict schemas, and the tests that keep them *honest*.",
  shortBio:
    "Final-year CS undergrad who builds and ships backend-heavy products: real-time platforms, LLM pipelines with strict schemas, and the tests that keep them honest.",
  location: {
    city: "Vadodara",
    region: "Gujarat, India",
    lat: 22.3072,
    lng: 73.1812,
    timeZone: "Asia/Kolkata",
    tzLabel: "IST",
  },
  availability:
    "Open to software engineering and AI engineering roles and internships. I usually reply within a day.",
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

/** Mirrors the "Technical Skills" block of public/resume.pdf, so the site and the PDF never disagree. */
export const techStack = {
  Languages: ["Java", "Python", "TypeScript", "JavaScript", "SQL"],
  "Backend & Web": ["Node.js", "Express.js", "FastAPI", "REST APIs", "React", "Server-Sent Events", "JWT"],
  AI: ["Gemini API", "Prompt Engineering", "Structured Outputs", "LLM Evaluation", "Pydantic"],
  "Databases & Tools": ["MongoDB", "SQLite", "Git", "GitHub Actions (CI)", "Docker", "pytest", "Vitest"],
} as const;

export const capabilities = [
  {
    title: "Backend & API Engineering",
    description:
      "REST APIs in Node.js/Express and FastAPI: JWT auth, rate limiting, signature-verified idempotent webhooks, and MongoDB geospatial queries.",
    icon: "server",
  },
  {
    title: "Applied AI Systems",
    description:
      "LLM features you can trust: schema-validated structured outputs with Pydantic, decisions computed in code, and personal data removed before any model call.",
    icon: "brain",
  },
  {
    title: "Full-Stack Web Apps",
    description:
      "React and TypeScript front ends on Express and MongoDB, with live updates streamed over Server-Sent Events.",
    icon: "layout",
  },
  {
    title: "Testing & Evaluation",
    description:
      "70 pytest tests and a Vitest suite running in GitHub Actions, plus benchmarks that measure latency, cost and model bias.",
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
    decision: "Strict Pydantic schemas + blind screening",
    architecture:
      "FastAPI service calling the Gemini API. Model output must validate against a strict Pydantic JSON schema, and the shortlist decision is computed in code, not by the model. Blind mode removes name and contact details before any model call.",
    proof: {
      value: "25/25",
      label: "shortlist labels matched in a synthetic benchmark",
      detail: "2.5 s median latency · about $1.70 per 1,000 resumes · 70 pytest tests in CI",
      source: "HireLens benchmark",
    },
    highlights: [
      "Schema-validated model output; the final decision is computed in code",
      "Blind mode removes name and contact details before any model call",
      "Matched all 25 shortlist labels in a synthetic benchmark at 2.5 s median latency and about $1.70 per 1,000 resumes",
      "The benchmark caught a bias against overqualified candidates, fixed in the prompt; 70 pytest tests run in CI",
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
    metric: { value: "22", label: "REST endpoints" },
    title: "EventX",
    tagline: "Full-stack event management platform",
    summary:
      "Event platform covering sign-up, registration, Razorpay payments, attendance and certificates, on a React front end and an Express API.",
    problem: "A paid event needs accounts, payments, attendance and certificates, and nobody should get a seat on a payment that can't be verified.",
    decision: "JWT/bcrypt auth + Razorpay signature checks + pdf-lib certificates",
    architecture:
      "Express 5 REST API on MongoDB with JWT auth and bcrypt password hashing. Razorpay orders are created server-side and every payment is checked with an HMAC-SHA256 signature before it's accepted. pdf-lib generates each attendee's certificate, with a public endpoint to verify it.",
    proof: {
      value: "22",
      label: "REST endpoints across events, registrations, payments and certificates",
      detail: "HMAC-SHA256 payment verification · pdf-lib certificates and invoices · public certificate check",
      source: "EventX repository",
    },
    highlights: [
      "JWT auth with bcrypt password hashing and express-validator input checks",
      "Razorpay order creation plus HMAC-SHA256 signature verification for paid registrations",
      "pdf-lib certificates and invoices, with a public certificate-verification endpoint",
    ],
    stack: ["React", "Node.js", "Express", "MongoDB", "JWT", "Razorpay", "pdf-lib"],
    links: [
      { label: "Live demo", href: "https://event-x-lime.vercel.app" },
      { label: "GitHub", href: "https://github.com/saipranav-2805/eventX" },
    ],
    wake: "https://eventx-v1vo.onrender.com/",
  },
  {
    index: "03",
    metric: { value: "312 ms", label: "p95 · 100k donors" },
    title: "RaktSetu — Emergency Blood Donor Matching",
    tagline: "Emergency blood-donor matching",
    summary:
      "Alerts compatible donors in widening waves (5 to 50 km) and shows acceptances to the requester live over Server-Sent Events.",
    problem: "In an emergency, compatible donors nearby have to be found in seconds, and no request should confirm more donors than the units it needs.",
    decision: "2dsphere geospatial index + atomic MongoDB updates",
    architecture:
      "MongoDB 2dsphere index with $geoNear queries finds nearby eligible donors and ranks them on 5 factors. Alerts go out in widening waves from 5 to 50 km, acceptances stream to the requester over Server-Sent Events, and atomic MongoDB updates stop over-booking.",
    proof: {
      value: "312 ms",
      label: "p95 geo search across 100,000 synthetic donors",
      detail: "local benchmark · 50 simultaneous accepts for 2 units → exactly 2 confirmed, 48 waitlisted",
      source: "RaktSetu benchmark",
    },
    highlights: [
      "Geospatial donor search: 312 ms p95 across 100,000 synthetic donors (local benchmark), ranked on 5 factors",
      "50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48 (atomic MongoDB updates)",
      "WhatsApp OTP login, rate limiting, and signature-verified, idempotent webhooks",
      "Tested with Vitest in a GitHub Actions pipeline",
    ],
    stack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "SSE", "Vitest", "GitHub Actions"],
    links: [
      { label: "Live demo", href: "https://raktsetu-pranav.vercel.app" },
      { label: "GitHub", href: "https://github.com/saipranav-2805/Rakt-Setu" },
    ],
    wake: "https://rakt-setu-6452.onrender.com/health",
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
    { k: "Focus", v: "Backend · LLM pipelines · real-time systems" },
    { k: "Shipped", v: "HireLens · RaktSetu · EventX" },
  ],
  stats: [
    { value: 8.79, decimals: 2, suffix: "", label: "CGPA / 10", note: "B.Tech CSE · VIT-AP" },
    { value: 312, decimals: 0, suffix: "ms", label: "p95 geo search", note: "100k synthetic donors · RaktSetu" },
    { value: 25, decimals: 0, suffix: "/25", label: "benchmark labels matched", note: "HireLens · synthetic benchmark" },
    { value: 70, decimals: 0, suffix: "", label: "pytest tests in CI", note: "HireLens" },
  ],
  flagship: ["01", "03", "02"], // project indexes, in display order
} as const;
