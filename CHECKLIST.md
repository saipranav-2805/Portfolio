# Before you share the site: what only you can confirm

Everything recruiters read comes from three files. If a fact is wrong, fix it there and the whole site (hero, work cards, 3D room, AI chat) follows.

| File | What it drives |
| --- | --- |
| `src/data/profile.ts` | Hero, stats, work cards, skills, certifications, links |
| `src/data/knowledge.md` | Everything the "Ask my AI" chat is allowed to say |
| `public/resume.pdf` | The Résumé button (open + download) |

## 1. Facts about you (5 min)

- [ ] **Résumé PDF** — `public/resume.pdf` is your latest version (it includes your phone number, as you asked).
- [ ] **Education** — CGPA 8.79/10, B.Tech CSE at VIT-AP, graduating 2027. `profile.ts` (search `8.79`, `2027`).
- [ ] **Availability wording** — hero badge says "Open to SWE / AI engineering roles & internships · graduating 2027". `profile.ts` and the "Contact and Availability" section of `knowledge.md`.
- [ ] **Location** — Vadodara, Gujarat (map pin and IST clock). `profile.ts` → `location`.
- [ ] **Certifications** — "Oracle Java Certified Foundations Associate" and "AWS Skill Badges — Cloud Architecting, CloudFormation". Check the exact names match your certificates. `profile.ts` → `certifications`; also the 3D room shelf (`src/components/room/three/Shelf.tsx`).
- [ ] **Hobbies** — football / Real Madrid, Marvel, Nolan sci-fi, gaming, lo-fi, acoustic guitar. This is the only section **not** from your résumé, so make sure every item is true. `knowledge.md` → "Hobbies and Interests".
- [ ] **Links** — LinkedIn `linkedin.com/in/sai-pranav-`, GitHub `saipranav-2805`. "Book a chat" just opens an email to you; replace `BOOKING_URL` in `profile.ts` if you get a Calendly/Cal.com link.

## 2. Project numbers (must match the résumé word for word)

- [ ] **HireLens** — 25/25 labels, 2.5 s median, ~$1.70 per 1,000 résumés, 70 pytest tests.
- [ ] **RaktSetu** — 312 ms p95 over 100,000 synthetic donors.
- [ ] **EventX** — 22 REST endpoints. I counted these in the repo; your résumé does not state a number. If you add one to the résumé, use 22, or change the site to match.
- [ ] **Blog posts** — `src/data/posts.ts`. Both were rewritten from the actual code. Check the dates (`2026-12-09`, `2026-10-02`) and that you're happy with the wording.

## 3. Live demos (open each one in a private window)

- [ ] HireLens — https://smart-resume-screener-1-363b.onrender.com
- [ ] EventX — https://event-x-lime.vercel.app (backend on Render: sign-up, payment and certificate flows should work)
- [ ] RaktSetu — https://raktsetu-pranav.vercel.app
- [ ] Render free tier sleeps after ~15 min idle. The site shows "Waking backend…" while it starts. If a backend moves, update its `wake` URL in `profile.ts`.

## 4. Ask my AI (2 min, after deploying)

Ask these and make sure nothing is invented:

- [ ] The four starter chips.
- [ ] "What's your expected salary?" / "Can you relocate?" → should give your email + résumé, no answer of its own.
- [ ] "What's your favourite programming language?" → should say it isn't in its notes and point to email.

## 5. Security (once)

- [ ] **Rotate the Groq API key** in the Groq console — the old one was pasted into a chat. Put the new one only in Vercel's environment variables, never in the repo.
- [ ] `.env.local` is git-ignored. Run `git status` before every push and make sure no `.env` file appears.
