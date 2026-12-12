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
    title: "Designing Blind Screening PII Redaction in a FastAPI LLM Pipeline",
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

## Let the schema do the arguing

Gemini's reply has to validate against a Pydantic schema. If it doesn't, the request fails with a clear error instead of passing half-parsed data downstream. Only overloads and network errors are retried.

The important part: **the shortlist decision is not the model's call.** The model returns a score; the code clamps it, then sets the shortlist flag and the verdict from a configured threshold:

\`\`\`python
scored.match_score = max(1.0, min(10.0, round(scored.match_score, 1)))
scored.is_shortlisted = scored.match_score >= self.threshold
\`\`\`

## Benchmarks catch what reviews miss

A separate evaluation script runs 25 labelled resume/job-description cases through the same pipeline. It matched all 25 shortlist labels at 2.5 s median latency, about $1.70 per 1,000 resumes. More usefully, the first run exposed a bias against an overqualified candidate, which I fixed in the scoring prompt. The code is covered by 70 pytest tests that run in CI with Gemini responses faked.

## Takeaways

- Treat redaction as a testable pipeline step, not a prompt instruction.
- Validate model output against a schema and fail loudly when it doesn't match.
- Keep decisions in code; use the model for extraction and scoring evidence.`,
  },
  {
    slug: "eventx-express-api-razorpay-signatures",
    title: "Building EventX's Express API: JWT Auth, Razorpay Signatures and pdf-lib Certificates",
    date: "2026-10-02",
    readMinutes: 4,
    summary:
      "How EventX's 22 REST endpoints are organised, why payments are checked with an HMAC signature on the server, and how certificates are generated.",
    body: `EventX is a full-stack event platform: sign-up, event pages, registrations, Razorpay payments, attendance and certificates. The backend is an Express 5 API on MongoDB with 22 REST endpoints.

## One router per resource

Events, users, registrations, payments, email and certificates each get their own Express router. Protected routes put \`authMiddleware\` in the route definition, so it's obvious at a glance what needs a login:

\`\`\`js
router.post("/register/:eventId", authMiddleware, async (req, res) => { /* … */ });
\`\`\`

Passwords are hashed with bcrypt, sessions are JWTs verified by the middleware, and express-validator checks input on the sign-up and event routes.

## Payments: verify on the server

The browser's "payment succeeded" callback is only a hint. The server creates the Razorpay order, and after checkout the client sends back the order id, payment id and signature. The server recomputes the signature with its secret before accepting the payment:

\`\`\`js
const expected = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(razorpay_order_id + "|" + razorpay_payment_id)
  .digest("hex");
if (expected !== razorpay_signature) return res.status(400).json({ message: "Payment verification failed" });
\`\`\`

## Certificates with pdf-lib

pdf-lib draws each attendee's certificate (and a registration invoice) on the server. Every certificate has an id, and a public endpoint verifies it, so anyone can check that a certificate is real.

## What I'd do differently

I'd write an OpenAPI spec first. It would double as documentation and as the single source for request validation, and I'd move the payment check into registration itself, so a paid seat can only be created with a verified payment.`,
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
