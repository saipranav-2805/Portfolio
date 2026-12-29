# Sai Pranav Yellaram — Portfolio

Personal portfolio of **Sai Pranav Yellaram**: AI and full-stack developer, graduating 2027 (B.Tech CSE, VIT-AP).

**Live:** [portfolio-saipranavyellaram.vercel.app](https://portfolio-saipranavyellaram.vercel.app) · [LinkedIn](https://www.linkedin.com/in/sai-pranav-/) · [GitHub](https://github.com/saipranav-2805)

The first screen is a picture of the site's 3D room with my name over it. Below it are my projects with real screenshots and a recorded demo, my skills, a short About section and my contact details. You can also walk around the 3D room or ask an AI assistant that answers from my notes.

## Featured projects

| Project | What it is | Live | Stack |
| --- | --- | --- | --- |
| [HireLens](https://github.com/saipranav-2805/hirelens) | AI resume screener that explains its score. Model replies are checked with Pydantic, code makes the final decision, and blind mode hides who the candidate is | [demo](https://smart-resume-screener-1-363b.onrender.com) | Python, FastAPI, Gemini API, Pydantic, SQLite |
| [RaktSetu](https://github.com/saipranav-2805/Rakt-Setu) | Emergency blood-donor matching that emails nearby donors first, updates live, and never confirms more donors than needed. Demo donors are simulated | [demo](https://raktsetu-pranav.vercel.app) | TypeScript, React, Node.js, Express, MongoDB |
| [PDF Chatbot](https://github.com/saipranav-2805/local-pdf-rag-chatbot) | Answers questions about your PDFs with RAG and locally run models. Adapted from an open-source template | Runs locally | TypeScript, Next.js, LangGraph, Ollama |
| [EventX](https://github.com/saipranav-2805/eventX) | Side project: event sign-ups, registrations and PDF certificates | [demo](https://event-x-lime.vercel.app) | React, Node.js, Express, MongoDB |

The demo backends run on Render's free tier. The site pings their health URLs quietly when a visitor lands, and each project shows a short note until its server answers.

## What's inside this site

- **Greeting preloader** in Telugu, Hindi, Gujarati, English and more, with live load progress.
- **First screen**: a still of the 3D room with moving ink behind the text. The monitor on the desk switches between two projects.
- **Motion that respects the reader**: GSAP + ScrollTrigger reveals play once; Lenis smooth scrolling hands back to native scrolling after the first full pass. Honours `prefers-reduced-motion`.
- **Theme engine**: four Catppuccin flavours × fourteen accents, switched with a circular View Transition. Every combination meets WCAG AA text contrast.
- **About section**: a shared click counter and visitor count on [Abacus](https://v2.jasoncameron.dev/abacus/) (throttled to stay within rate limits), and a real OpenStreetMap view of Vadodara with local time.
- **AI assistant**: a small RAG system — keyword retrieval over a markdown knowledge file, answers streamed from Groq, grounded by strict rules, with a deterministic offline fallback when no key is set.
- **3D developer room** (desktop only): React Three Fiber scene with six interactive stations, a sky that follows the real time in Vadodara, and procedurally generated lo-fi music (Web Audio, no audio files).
- **SEO & sharing**: a share picture for link previews, canonical URL, `robots.txt` and `sitemap.xml`.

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
  app/            routes: home, posts, /room, /api/chat, share picture, robots, sitemap
  components/     hero, sections, bento (map, colours, counter), chat, motion, theme, room (3D)
  data/           profile, projects, posts, and the assistant's knowledge.md
  lib/            Catppuccin theme builder, Abacus client, assistant persona
```

## Credits

Designed, owned and maintained by Sai Pranav Yellaram. [Claude](https://claude.com) was used as an AI assistant for research, parts of the code, testing and documentation.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
