# Sai Pranav Yellaram — Portfolio

Personal portfolio of **Sai Pranav Yellaram**: backend engineer, full-stack developer and applied-AI builder, graduating 2027 (B.Tech CSE, VIT-AP).

**Live:** [portfolio-saipranavyellaram.vercel.app](https://portfolio-saipranavyellaram.vercel.app) · [LinkedIn](https://www.linkedin.com/in/sai-pranav-/) · [GitHub](https://github.com/saipranav-2805)

The site is built so a recruiter gets the essentials in the first screen — role, status, core stack, flagship work and numbers — and anyone curious can go deeper: a live playground, an AI assistant that answers from my notes, and a 3D room of my desk.

## Featured projects

| Project | What it is | Live | Stack |
| --- | --- | --- | --- |
| [HireLens](https://github.com/saipranav-2805/hirelens) | AI resume screener that explains its score. Model replies are checked with Pydantic, code makes the final decision, and blind mode hides who the candidate is | [demo](https://smart-resume-screener-1-363b.onrender.com) | Python, FastAPI, Gemini API, Pydantic, SQLite |
| [RaktSetu](https://github.com/saipranav-2805/Rakt-Setu) | Emergency blood-donor matching that emails nearby donors first, updates live, and never confirms more donors than needed. Demo donors are simulated | [demo](https://raktsetu-pranav.vercel.app) | TypeScript, React, Node.js, Express, MongoDB |
| [PDF Chatbot](https://github.com/saipranav-2805/local-pdf-rag-chatbot) | Answers questions about your PDFs with RAG and locally run models. Adapted from an open-source template | Runs locally | TypeScript, Next.js, LangGraph, Ollama |
| [EventX](https://github.com/saipranav-2805/eventX) | Side project: event sign-ups, registrations and PDF certificates | [demo](https://event-x-lime.vercel.app) | React, Node.js, Express, MongoDB |

The demo backends run on Render's free tier. The site pings their health URLs quietly when a visitor lands, and each project card shows "Waking backend (~20–30s)…" until they answer.

## What's inside this site

- **No loading screen**: the first screen is readable straight from the HTML, before any JavaScript runs. A small greeting beside the status pill says hello in Telugu, Hindi, Gujarati and more.
- **Plain-sight hero**: everything a recruiter needs above the fold.
- **Motion that respects the reader**: GSAP + ScrollTrigger reveals play once; Lenis smooth scrolling hands back to native scrolling after the first full pass. Honours `prefers-reduced-motion`.
- **Theme engine**: four Catppuccin flavours × fourteen accents, switched with a circular View Transition. Every combination meets WCAG AA text contrast.
- **Live playground**: a global click counter and visitor count on [Abacus](https://v2.jasoncameron.dev/abacus/) (throttled to stay within rate limits), and a real OpenStreetMap view of Vadodara with local time.
- **AI assistant**: a small RAG system — keyword retrieval over a markdown knowledge file, answers streamed from Groq, grounded by strict rules, with a deterministic offline fallback when no key is set, or when Groq is slow, busy or drops out mid-answer.
- **3D developer room** (desktop only): React Three Fiber scene with six interactive stations, a sky that follows the real time in Vadodara, and procedurally generated lo-fi music (Web Audio, no audio files).
- **On-demand code**: the chat drawer, the animation engine and the 3D room are only downloaded when they're needed.
- **Safe defaults**: security headers with a content security policy, a chat rate limit and size limit, and one structured log line per chat request (never the message or IP).
- **SEO & sharing**: generated Open Graph card, canonical URL, `robots.txt` and `sitemap.xml`.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · GSAP · Framer Motion · Lenis · Three.js / React Three Fiber · Groq SDK · Abacus · OpenStreetMap

## Run it locally

```bash
npm install
cp .env.example .env.local   # optional: add GROQ_API_KEY for AI answers
npm run dev                  # http://localhost:3000
```

Everything works without environment variables: the assistant falls back to offline answers, and counters use a separate namespace in development and preview deployments.

```bash
npm run lint && npm run typecheck
npm run build && npm test    # starts the built site with a fake AI server; nothing external is called
```

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Enables Groq-generated assistant answers (server-only) |
| `GROQ_MODEL` | Optional model override (default `openai/gpt-oss-120b`) |
| `NEXT_PUBLIC_SITE_URL` | Live URL for canonical links, share card and sitemap |
| `NEXT_PUBLIC_ABACUS_NAMESPACE` | Namespace for the public click and visitor counters |

## Project layout

```
src/
  app/            routes: home, posts, /room, /api/chat, OG image, robots, sitemap
  components/     hero, sections, bento playground, chat, motion, theme, room (3D)
  data/           profile, projects, posts, and the assistant's knowledge.md
  lib/            Catppuccin theme builder, Abacus client, assistant persona
```

## Credits

Designed, owned and maintained by Sai Pranav Yellaram. [Claude](https://claude.com) was used as an AI assistant for research, parts of the code, testing and documentation.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
