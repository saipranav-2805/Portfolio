export type Post = {
  slug: string;
  title: string;
  date: string; // ISO date
  readMinutes: number;
  summary: string;
  body: string; // lightweight markdown: ## headings, paragraphs, - lists, ``` code, **bold**, `code`
};

export const posts: Post[] = [
  {
    slug: "blind-screening-pii-redaction-fastapi",
    title: "How HireLens Hides Who You Are Before the AI Scores You",
    date: "2026-12-09",
    readMinutes: 5,
    summary:
      "How HireLens strips names and contact details before any model call, and why the shortlist decision is computed in code instead of by the LLM.",
    body: `When I built HireLens, one design rule came first: **in blind mode, the model never sees who the candidate is.** Names, emails, phone numbers and profile links carry no signal about skill, but they can carry bias.

## Redact before you prompt

The screening pipeline is four steps: parse, (optional) redact, extract, score. Text comes out of the PDF with pdfplumber (pypdf as a fallback), and in blind mode the redaction step runs before either Gemini call:

\`\`\`python
def _run_screening(raw_text, job_description, blind_mode, session_id):
    text_to_process = raw_text
    if blind_mode:
        text_to_process, real_identities = ResumeAnonymizer.redact_pii(raw_text)
    structured_resume = ResumeExtractor().extract(text_to_process)
    scoring_result = ResumeScorer().score(structured_resume, job_description)
\`\`\`

\`redact_pii\` replaces emails, phone numbers, LinkedIn links, locations and the candidate's name with tokens like \`[EMAIL_REDACTED]\`. Because it's a plain function from text to text, it's easy to test on its own.

## Check the reply before using it

Gemini's reply has to validate against a Pydantic schema. If it doesn't, the request fails with a clear error instead of passing half-parsed data downstream. Only overloads and network errors are retried.

The important part: **the shortlist decision is not the model's call.** The model returns a score; the code clamps it, then sets the shortlist flag and the verdict from a configured threshold:

\`\`\`python
scored.match_score = max(1.0, min(10.0, round(scored.match_score, 1)))
scored.is_shortlisted = scored.match_score >= self.threshold
\`\`\`

## Benchmarks catch what reviews miss

A separate script runs 25 made-up, labelled resume and job description pairs through the same pipeline. It matched all 25 shortlist labels at 2.5 s median latency, about $1.70 per 1,000 resumes. More usefully, the first run exposed a bias against an overqualified candidate, which I fixed in the scoring prompt. The set is small and I tuned the prompt on it, so it's a sanity check, not proof of accuracy on real hiring. The code is covered by automated pytest tests that run in CI with Gemini's replies faked.

## Takeaways

- Treat redaction as a testable pipeline step, not a prompt instruction.
- Validate model output against a schema and fail loudly when it doesn't match.
- Keep decisions in code; use the model for extraction and scoring evidence.`,
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export const formatPostDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
