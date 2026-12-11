import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

export type Chunk = { heading: string; keywords: string[]; body: string; tokens: string[] };

const STOPWORDS = new Set(
  "a an and are as at be by can do does for from has have he his how i in is it its me my of on or tell that the their them this to was what when where which who why with you your yours about please give list show".split(
    " "
  )
);

const SYNONYMS: Record<string, string[]> = {
  stack: ["skills", "tech", "technologies"],
  skills: ["stack", "tech"],
  tech: ["stack", "skills"],
  experience: ["projects", "built", "work"],
  work: ["experience", "projects"],
  ai: ["llm", "rag", "ml"],
  llm: ["ai"],
  hire: ["contact", "available"],
  email: ["contact"],
  cv: ["resume"],
  college: ["education", "university"],
  gpa: ["cgpa", "education"],
  hobbies: ["interests", "fun"],
  certs: ["certifications"],
  blood: ["raktsetu"],
  strongest: ["top", "best"],
  best: ["top"],
  proudest: ["top", "best"],
  favourite: ["top", "best"],
  favorite: ["top", "best"],
  impressive: ["top", "best"],
  flagship: ["top", "best"],
  internships: ["internship", "available"],
  internship: ["available", "roles"],
  backend: ["stack", "node", "fastapi"],
  test: ["pytest", "tests", "benchmark"],
  tested: ["pytest", "tests", "benchmark"],
  testing: ["pytest", "tests", "benchmark"],
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.\-]+|[.\-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

let cache: Chunk[] | null = null;

export function loadChunks(): Chunk[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const raw = readFileSync(path.join(process.cwd(), "src/data/knowledge.md"), "utf8").replace(
    /<!--[\s\S]*?-->/g,
    ""
  );
  const chunks: Chunk[] = [];
  for (const section of raw.split(/^## /m).slice(1)) {
    const [headingLine, ...rest] = section.split("\n");
    let keywords: string[] = [];
    const bodyLines: string[] = [];
    for (const line of rest) {
      if (/^keywords:/i.test(line)) keywords = tokenize(line.replace(/^keywords:/i, "").replace(/,/g, " "));
      else bodyLines.push(line);
    }
    const heading = headingLine.trim();
    const body = bodyLines.join("\n").trim();
    chunks.push({ heading, keywords, body, tokens: tokenize(`${heading} ${body}`) });
  }
  cache = chunks;
  return chunks;
}

/** BM25-style scoring with heading/keyword boosts. Small corpus → fast and accurate enough. */
export function retrieve(query: string, k = 3): { chunk: Chunk; score: number }[] {
  const chunks = loadChunks();
  const base = tokenize(query);
  const terms = new Set(base);
  for (const t of base) SYNONYMS[t]?.forEach((s) => terms.add(s));
  if (terms.size === 0) return [];

  const N = chunks.length;
  const avgLen = chunks.reduce((s, c) => s + c.tokens.length, 0) / N;
  const df = (t: string) =>
    chunks.filter((c) => c.tokens.includes(t) || c.keywords.includes(t)).length;

  const scored = chunks.map((chunk) => {
    let score = 0;
    const headingTokens = tokenize(chunk.heading);
    for (const t of terms) {
      const n = df(t);
      if (n === 0) continue;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      const tf = chunk.tokens.filter((x) => x === t || (t.length > 4 && x.startsWith(t))).length;
      const k1 = 1.2;
      const b = 0.75;
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * chunk.tokens.length) / avgLen)));
      if (chunk.keywords.includes(t)) score += idf * 1.6;
      if (headingTokens.includes(t)) score += idf * 1.2;
    }
    return { chunk, score };
  });

  return scored
    .filter((s) => s.score > 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
