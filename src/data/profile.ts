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
    { name: "AWS Academy Cloud Architecting (+ CloudFormation badge)", issuer: "Amazon Web Services", year: "" },
  ],
  achievements: ["Solved 250+ DSA problems on LeetCode (Java)"],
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

export const techStack = {
  Languages: ["Java (primary DSA)", "Python", "TypeScript", "JavaScript", "SQL"],
  "Backend & Web": ["Node.js", "Express.js", "FastAPI", "REST APIs", "Server-Sent Events", "JWT / bcrypt", "React", "Next.js"],
  "AI & Data": ["Groq / Gemini APIs", "Pydantic", "Structured outputs", "Qdrant", "Sentence Transformers", "LLM evaluation"],
  "Databases & Tools": ["MongoDB", "PostgreSQL / Supabase", "SQLite", "Git", "GitHub Actions", "Docker", "pytest", "Vitest"],
} as const;

export const capabilities = [
  {
    title: "Backend & API Engineering",
    description:
      "Scalable REST APIs, auth flows, payment integrations, and clean data modeling in Java, FastAPI, and Node.js.",
    icon: "server",
  },
  {
    title: "Applied AI & RAG Systems",
    description:
      "End-to-end LLM pipelines, semantic retrieval with Qdrant & Sentence Transformers, structured JSON outputs, and PII redaction.",
    icon: "brain",
  },
  {
    title: "Full-Stack Web Apps",
    description:
      "Responsive React/Next.js interfaces backed by Express, MongoDB, and automated CI/CD deployments.",
    icon: "layout",
  },
  {
    title: "Embedded & Security Research",
    description:
      "Raspberry Pi hardware prototyping and ML-based wireless network intrusion detection research.",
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
  /** Headline number shown on the work row. Must restate a fact from `highlights`. */
  metric?: { value: string; label: string };
};

export const projects: Project[] = [
  {
    index: "01",
    metric: { value: "25/25", label: "benchmark labels matched" },
    title: "HireLens — Smart Resume Screener",
    tagline: "Explainable LLM candidate screening",
    summary:
      "FastAPI pipeline that parses PDF/DOCX resumes, scores them against a job description with schema-validated LLM output, and explains matched skills, gaps and the shortlist decision.",
    highlights: [
      "Blind Screening mode strips names and contact details before any model call",
      "Strict Pydantic JSON schema; the final decision is computed in code, not by the model",
      "Matched all 25 labels in a synthetic benchmark at 2.5 s median latency (~$1.70 / 1,000 resumes)",
      "Benchmark caught a bias against overqualified candidates; 70 pytest tests run in CI",
    ],
    stack: ["Python", "FastAPI", "Pydantic", "LLM API", "PyPDF", "python-docx", "SQLite", "pytest"],
    links: [{ label: "GitHub", href: "https://github.com/saipranav-2805/hirelens" }],
  },
  {
    index: "02",
    metric: { value: "30+", label: "REST endpoints" },
    title: "EventX",
    tagline: "Full-stack event management platform",
    summary:
      "Event platform with ticketing, payments and automatic certificates: 30+ REST endpoints behind JWT/bcrypt auth, Razorpay checkout with verified webhooks, and pdf-lib certificate generation.",
    highlights: [
      "30+ REST endpoints with role-based JWT auth and bcrypt password hashing",
      "Razorpay order + signature-verified webhook flow for paid registrations",
      "Automated pdf-lib participation certificates generated per attendee",
    ],
    stack: ["React", "Node.js", "Express", "MongoDB", "JWT", "Razorpay", "pdf-lib"],
    links: [{ label: "GitHub", href: "https://github.com/saipranav-2805/eventX" }],
  },
  {
    index: "03",
    metric: { value: "312ms", label: "p95 · 100k donors" },
    title: "RaktSetu",
    tagline: "Emergency blood-donor matching",
    summary:
      "Alerts compatible donors in widening waves (5 → 50 km) and streams acceptances to the requester live over Server-Sent Events, with atomic updates that prevent over-booking.",
    highlights: [
      "50 simultaneous accepts for 2 units → exactly 2 confirmed, 48 waitlisted (atomic MongoDB updates)",
      "Geospatial donor search: 312 ms p95 across 100,000 synthetic donors, ranked on 5 factors",
      "WhatsApp OTP login, rate limiting, signature-verified idempotent webhooks",
      "Vitest suite running in a GitHub Actions pipeline",
    ],
    stack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "SSE", "Vitest", "GitHub Actions"],
    links: [
      { label: "Live", href: "https://raktsetu-pranav.vercel.app" },
      { label: "GitHub", href: "https://github.com/saipranav-2805/Rakt-Setu" },
    ],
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
    { k: "Focus", v: "Backend · RAG / LLM pipelines · real-time" },
    { k: "Shipped", v: "HireLens · RaktSetu · EventX" },
  ],
  stats: [
    { value: 8.79, decimals: 2, suffix: "", label: "CGPA / 10", note: "B.Tech CSE · VIT-AP" },
    { value: 250, decimals: 0, suffix: "+", label: "DSA problems", note: "LeetCode · Java" },
    { value: 312, decimals: 0, suffix: "ms", label: "p95 geo search", note: "100k synthetic donors · RaktSetu" },
    { value: 70, decimals: 0, suffix: "", label: "pytest tests in CI", note: "HireLens" },
  ],
  flagship: ["01", "03", "02"], // project indexes, in display order
} as const;
