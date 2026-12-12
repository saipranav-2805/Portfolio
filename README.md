# Sai Pranav Yellaram — Portfolio

Personal portfolio of **Sai Pranav Yellaram**: backend engineer, full-stack developer and applied-AI builder, graduating 2027 (B.Tech CSE, VIT-AP).

**Live:** [portfolio-saipranavyellaram.vercel.app](https://portfolio-saipranavyellaram.vercel.app) · [LinkedIn](https://www.linkedin.com/in/sai-pranav-/) · [GitHub](https://github.com/saipranav-2805)

The site is built so a recruiter gets the essentials in the first screen — role, status, core stack, flagship work and numbers — and anyone curious can go deeper: a live playground, an AI assistant that answers from my notes, and a 3D room of my desk.

## Featured projects

| Project | What it is | Live | Stack |
| --- | --- | --- | --- |
| [HireLens](https://github.com/saipranav-2805/hirelens) | Explainable LLM resume screener: strict Pydantic schemas, decision computed in code, blind mode, 25/25 benchmark labels, 70 pytest tests in CI | [demo](https://smart-resume-screener-1-363b.onrender.com) | Python, FastAPI, Gemini API, Pydantic, SQLite |
| [EventX](https://github.com/saipranav-2805/eventX) | Event platform: 22 REST endpoints, JWT/bcrypt auth, Razorpay HMAC signature checks, pdf-lib certificates | [demo](https://event-x-lime.vercel.app) | React, Node.js, Express, MongoDB |
| [RaktSetu](https://github.com/saipranav-2805/Rakt-Setu) | Emergency blood-donor matching: 2dsphere geo search (312 ms p95 over 100,000 synthetic donors), live updates over SSE, atomic booking | [demo](https://raktsetu-pranav.vercel.app) | TypeScript, React, Node.js, Express, MongoDB |

The demo backends run on Render's free tier. The site pings their health URLs quietly when a visitor lands, and each project card shows "Waking backend (~20–30s)…" until they answer.

## What's inside this site

- **Greeting preloader** in Telugu, Hindi, Gujarati, English and more, with live load progress.
- **Plain-sight hero**: everything a recruiter needs above the fold.
- **Motion that respects the reader**: GSAP + ScrollTrigger reveals play once; Lenis smooth scrolling hands back to native scrolling after the first full pass. Honours `prefers-reduced-motion`.
- **Theme engine**: four Catppuccin flavours × fourteen accents, switched with a circular View Transition. Every combination meets WCAG AA text contrast.
- **Live playground**: a global click counter and visitor count on [Abacus](https://v2.jasoncameron.dev/abacus/) (throttled to stay within rate limits), and a real OpenStreetMap view of Vadodara with local time.
- **AI assistant**: a small RAG system — keyword retrieval over a markdown knowledge file, answers streamed from Groq, grounded by strict rules, with a deterministic offline fallback when no key is set.
- **3D developer room** (desktop only): React Three Fiber scene with six interactive stations, a sky that follows the real time in Vadodara, and procedurally generated lo-fi music (Web Audio, no audio files).
- **SEO & sharing**: generated Open Graph card, canonical URL, `robots.txt` and `sitemap.xml`.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · GSAP · Framer Motion · Lenis · Three.js / React Three Fiber · Groq SDK · Abacus · OpenStreetMap

## Run it locally

```bash
npm install
cp .env.example .env.local   # optional: add GROQ_API_KEY for AI answers
npm run dev                  # http://localhost:3000
```

Everything works without environment variables: the assistant falls back to offline answers, and counters use a separate development namespace.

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

---

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
