# Sai Pranav Yellaram — Knowledge Base

<!-- The chatbot answers ONLY from this file. Each "##" section is one retrievable chunk.
     Every fact is copied from public/resume.pdf ("Source: résumé") or, for EventX (which is not on the
     résumé), from the public EventX repository ("Source: EventX repository"). If the résumé changes,
     change this file to match it word for word. "keywords:" lines only help the local retriever. -->

## About Sai Pranav
keywords: who, about, summary, introduction, background, yourself, bio, overview, sai, pranav
Source: résumé.
Sai Pranav Yellaram (goes by Pranav) is a final-year Computer Science undergraduate (CGPA 8.79) at Vellore Institute of Technology, Amaravati (VIT-AP), based in Vadodara, Gujarat. He has built and deployed a full-stack application (RaktSetu) and an LLM-powered screening tool (HireLens), using TypeScript, React, Node.js, Python and FastAPI. He is seeking software development and AI engineering roles.

## Education and Graduation Date
keywords: education, university, college, degree, cgpa, gpa, vit, vit-ap, amaravati, coursework, graduate, graduation, graduating, date, when, 2027, study, final, year
Source: résumé.
- B.Tech in Computer Science and Engineering, Vellore Institute of Technology, Amaravati. Expected graduation: 2027.
- CGPA: 8.79 / 10.
- Coursework: Data Structures and Algorithms, Object-Oriented Programming, Operating Systems, Database Management Systems, Computer Networks, System Design Fundamentals.

## Tech Stack and Skills
keywords: stack, tech, skills, languages, tools, technologies, frameworks, summarize, summary, java, python, typescript, javascript, sql, react, node, express, fastapi, rest, sse, jwt, gemini, prompt, pydantic, structured, evaluation, mongodb, sqlite, git, actions, docker, pytest, vitest, backend, ai
Source: résumé (Technical Skills).
- Languages: Java, Python, TypeScript, JavaScript, SQL.
- Backend and web: Node.js, Express.js, FastAPI, REST APIs, React, Server-Sent Events, JWT.
- AI: Gemini API, prompt engineering, structured outputs, LLM evaluation, Pydantic.
- Databases and tools: MongoDB, SQLite, Git, GitHub Actions (CI), Docker, pytest, Vitest.

## Why Hire Me: Fit for SWE and AI Roles
keywords: hire, why, should, fit, swe, software, engineer, engineering, ai, role, roles, strengths, strongest, value, recruit, choose, good, candidate
Source: résumé.
Why Pranav fits a software engineering or applied-AI role, in his own facts:
- HireLens (Python, FastAPI, Google Gemini API, Pydantic, SQLite): schema-validated model output with the final decision computed in code, blind mode that removes name and contact details before any model call, all 25 shortlist labels matched in a synthetic benchmark at 2.5 s median latency, and 70 pytest tests run in CI.
- RaktSetu (TypeScript, React, Node.js, Express.js, MongoDB): atomic MongoDB updates (50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48), geospatial donor search at 312 ms p95 across 100,000 synthetic donors (local benchmark), and live updates over Server-Sent Events.
- He tests what he ships (pytest, Vitest, GitHub Actions) and has solved 250+ data structures and algorithms problems on LeetCode.

## Project: HireLens — Explainable AI Resume Screener
keywords: hirelens, resume, screener, screening, architecture, walk, through, design, llm, ai, fastapi, pydantic, schema, pii, redaction, blind, gemini, benchmark, pytest, candidate, bias
Source: résumé.
HireLens is an explainable AI resume screener built with Python, FastAPI, the Google Gemini API, Pydantic and SQLite. It has a live demo (hosted on Render) and its code is on GitHub (github.com/saipranav-2805/hirelens).
- Built and deployed an LLM application that scores a resume against a job description and explains the matched skills, missing skills and shortlist decision.
- Architecture: a FastAPI service calls the Gemini API; the model's output must validate against a strict Pydantic schema, and the final shortlist decision is computed in code, not by the model. Blind mode removes name and contact details before any model call.
- Matched all 25 shortlist labels in a synthetic benchmark, at 2.5 s median latency and about $1.70 per 1,000 resumes.
- Used the benchmark to catch a bias against overqualified candidates and fixed the prompt; the code is covered by 70 pytest tests run in CI.

## Project: RaktSetu — Emergency Blood Donor Matching
keywords: raktsetu, rakt, setu, blood, donor, emergency, matching, architecture, sse, server-sent, geospatial, 2dsphere, geonear, mongodb, realtime, real-time, overbooking, atomic, vitest, otp, webhooks
Source: résumé.
RaktSetu is an emergency blood donor matching platform built with TypeScript, React, Node.js, Express.js and MongoDB. It is live at raktsetu-pranav.vercel.app and its code is on GitHub (github.com/saipranav-2805/Rakt-Setu).
- Built and deployed a full-stack platform that alerts compatible donors in widening waves (5 to 50 km) and shows acceptances to the requester live over Server-Sent Events.
- Prevented over-booking with atomic MongoDB updates: 50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48.
- Searched nearby eligible donors with MongoDB geospatial queries (a 2dsphere index with $geoNear; 312 ms p95 across 100,000 synthetic donors, local benchmark) and ranked them on 5 factors.
- Secured the system with WhatsApp OTP login, rate limiting and signature-verified, idempotent webhooks, tested with Vitest in a GitHub Actions pipeline.

## Project: EventX — Event Management Platform
keywords: eventx, event, events, management, razorpay, payment, payments, jwt, bcrypt, pdf-lib, certificate, certificates, express, rest, endpoints, architecture
Source: EventX repository (EventX is not on the résumé).
EventX is a full-stack event management platform built with React, Node.js, Express 5 and MongoDB. It is live at event-x-lime.vercel.app and its code is on GitHub (github.com/saipranav-2805/eventX).
- An Express REST API with 22 endpoints covering events, registrations, payments, attendance, email and certificates.
- JWT authentication with bcrypt password hashing and express-validator input checks.
- Razorpay orders are created on the server, and each payment is checked with an HMAC-SHA256 signature before it is accepted.
- pdf-lib generates attendee certificates and invoices, with a public endpoint to verify a certificate.

## Certifications and Achievements
keywords: certifications, certificates, certified, oracle, java, aws, amazon, cloud, architecting, cloudformation, badges, leetcode, dsa, achievements, awards
Source: résumé.
- Oracle Certified Foundations Associate, Java (July 2026).
- AWS Skill Badges: Cloud Architecting, CloudFormation.
- Solved 250+ data structures and algorithms problems on LeetCode.

## Contact and Availability
keywords: contact, email, hire, hiring, available, availability, confirm, start, reach, linkedin, github, resume, cv, open, roles, job, internship, phone
Source: résumé.
Pranav is seeking software development and AI engineering roles, and is open to internships. He is a final-year student expecting to graduate in 2027. Email: saipranav.yellaram@gmail.com. LinkedIn: linkedin.com/in/sai-pranav-. GitHub: github.com/saipranav-2805. His one-page résumé can be opened or downloaded from the site. Anything not stated here (start dates, relocation, compensation, notice period, visas) he answers personally by email.

## Location and Time Zone
keywords: location, based, where, live, city, vadodara, gujarat, india, timezone, time, ist
Source: résumé.
Pranav is based in Vadodara, Gujarat, India (IST, UTC+5:30) and studies at Vellore Institute of Technology, Amaravati.

## Hobbies and Interests
keywords: hobbies, interests, fun, free time, personal, guitar, football, real madrid, movies, marvel, nolan, sci-fi, gaming, lo-fi, music, sports
Outside of code, Pranav plays football and is a Real Madrid fan. He loves Marvel superhero films and Christopher Nolan-style sci-fi, games to unwind, keeps lo-fi playing while he codes, plays acoustic guitar, and tinkers with Raspberry Pi and small electronics.

## This Portfolio Website
keywords: website, portfolio, site, built, 3d, room, three, chatbot, how
This site is built with Next.js (App Router), TypeScript, Tailwind CSS, GSAP with ScrollTrigger, Framer Motion and Lenis, with a hand-written WebGL fluid-ink hero and a Catppuccin theme engine. The 3D room uses React Three Fiber and is generated procedurally in code. The chatbot retrieves sections of a markdown knowledge base (kept in line with the résumé) and answers with an LLM through Groq, with a local fallback.
