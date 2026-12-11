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
    title: "Designing Blind Screening PII Redaction in FastAPI LLM Pipelines",
    date: "2026-11-18",
    readMinutes: 5,
    summary:
      "How HireLens strips names and contact details before any model call, and why the shortlist decision is computed in code instead of by the LLM.",
    body: `When I built HireLens, the first design rule was simple: **the model should never see who the candidate is.** Names, emails, phone numbers and profile links carry no signal about skill, but they can carry bias.

## Redact before you prompt

Redaction runs as its own pipeline stage, right after text extraction (PyPDF for PDFs, python-docx for Word files) and before anything is sent to the LLM:

\`\`\`python
def redact(text: str) -> RedactionResult:
    text, emails = EMAIL_RE.subn("[EMAIL]", text)
    text, phones = PHONE_RE.subn("[PHONE]", text)
    text, links = URL_RE.subn("[LINK]", text)
    text = strip_header_name(text)  # first non-empty line heuristic
    return RedactionResult(text=text, counts={"email": emails, "phone": phones, "link": links})
\`\`\`

Keeping it a pure function made it trivial to test: every regex has fixtures for the formats I actually saw in resumes (international phone numbers, obfuscated emails, LinkedIn short links).

## Let the schema do the arguing

The model returns JSON validated by a Pydantic schema: matched skills, missing skills, evidence quotes and a score per criterion. If validation fails, the request is retried once with the validation error attached, then fails loudly.

The important part: **the shortlist decision is not the model's call.** The final verdict is computed in code from the validated scores and thresholds, so it is deterministic and explainable.

## Benchmarks catch what reviews miss

A synthetic benchmark of labelled resume/JD pairs runs in CI. It matched all 25 shortlist labels at about 2.5 s median latency, and, more usefully, it exposed a bias against overqualified candidates that I then fixed in the prompt. The codebase is covered by 70 pytest tests.

## Takeaways

- Treat redaction as a testable stage, not a prompt instruction.
- Validate model output against a schema and retry with the error.
- Keep decisions in code; use the model for extraction and explanation.`,
  },
  {
    slug: "eventx-rest-endpoints-razorpay-webhooks",
    title: "Lessons from Building 30+ REST Endpoints & Razorpay Webhooks in EventX",
    date: "2026-10-02",
    readMinutes: 4,
    summary:
      "Route organisation, auth middleware and payment webhooks that stay correct when Razorpay retries.",
    body: `EventX grew from a weekend CRUD app into a platform with 30+ REST endpoints: events, registrations, payments, attendance and certificates. A few patterns kept it maintainable.

## Organise by resource, guard by role

Each resource has its own Express router, and authorization is declared at the route, not buried inside handlers:

\`\`\`js
router.post("/events", requireAuth, requireRole("organizer"), validate(eventSchema), createEvent);
\`\`\`

JWTs carry only the user id and role; passwords are hashed with bcrypt. Validation happens before the handler so handlers only see clean input.

## Payments: trust the webhook, not the browser

The client-side "payment succeeded" callback is a UX hint, not a source of truth. A registration is only confirmed when the Razorpay webhook arrives and:

- the **signature** verifies against the webhook secret (HMAC-SHA256 of the raw body),
- the order id matches a pending registration,
- the event has not been processed before (**idempotency** by payment id).

Razorpay retries webhooks, so the idempotency check matters: the second delivery becomes a no-op instead of a double registration.

## Certificates as a side effect

After an event, pdf-lib fills a certificate template per attendee. Generating them in a background step rather than inside a request kept response times predictable.

## What I'd do differently

I'd write the OpenAPI spec first. With 30+ endpoints, the spec would have doubled as documentation and as the source for request validation.`,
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
