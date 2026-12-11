# Sai Pranav Yellaram — Knowledge Base

<!-- The chatbot answers ONLY from this file. Each "##" section is one retrievable chunk.
     Keep sections focused and factual. "keywords:" lines help the local retriever. -->

## About Sai Pranav
keywords: who, about, summary, introduction, background, yourself, bio, overview
Sai Pranav Yellaram (goes by Pranav) is a final-year Computer Science and Engineering undergraduate at VIT-AP University (Vellore Institute of Technology, Amaravati), based in Vadodara, Gujarat, India. He works across backend engineering, full-stack development and applied AI systems. He has built and deployed a full-stack real-time platform (RaktSetu) and an LLM-powered resume screening tool (HireLens), using TypeScript, React, Node.js, Python and FastAPI. He is seeking software development and AI engineering roles.

## Education
keywords: education, university, college, degree, cgpa, gpa, vit, vit-ap, amaravati, coursework, graduate, graduation, study
- B.Tech in Computer Science and Engineering, VIT-AP University (Vellore Institute of Technology, Amaravati), expected 2027.
- CGPA: 8.79 / 10.
- Coursework: Data Structures and Algorithms, Object-Oriented Programming, Operating Systems, Database Management Systems, Computer Networks, System Design Fundamentals.

## Tech Stack and Skills
keywords: stack, tech, skills, languages, tools, technologies, frameworks, java, python, typescript, javascript, react, next, node, express, fastapi, mongodb, postgres, supabase, sqlite, docker, pytest
- Languages: Java (primary language for DSA), Python, TypeScript, JavaScript, SQL.
- Backend and web: Node.js, Express.js, FastAPI, REST APIs, Server-Sent Events, JWT and bcrypt auth, React, Next.js.
- AI: LLM APIs (Groq, Google Gemini), prompt engineering, structured outputs with Pydantic, LLM evaluation, Qdrant vector database, Sentence Transformers.
- Databases and tools: MongoDB, PostgreSQL / Supabase, SQLite, Git, GitHub Actions (CI), Docker, pytest, Vitest.

## Experience Overview
keywords: experience, work, worked, background, built, shipped, deployed, career, internship, job
Pranav's hands-on experience comes from shipping complete projects end to end rather than tutorials:
- HireLens / Smart Resume Screener: a deployed, explainable LLM screening application with a benchmark and 70 pytest tests in CI.
- RaktSetu: a deployed full-stack emergency blood-donor matching platform with real-time Server-Sent Events, geospatial queries and atomic concurrency control.
- EventX: a full-stack event platform with 30+ REST endpoints, JWT auth and Razorpay payments.
He has also solved 250+ data structures and algorithms problems on LeetCode.

## Why Hire Me: Backend Fit
keywords: hire, why, should, fit, backend, role, strengths, strongest, value, recruit, choose, good, candidate
Why Pranav fits a backend or applied-AI role, in his own facts:
- HireLens (Python, FastAPI, Pydantic, SQLite): strict JSON schemas for model output, the decision computed in code, a 25-label benchmark matched at 2.5 s median latency, and 70 pytest tests in CI.
- RaktSetu (TypeScript, Node.js, Express, MongoDB): atomic updates that confirmed exactly 2 of 50 simultaneous accepts, geospatial search at 312 ms p95 over 100,000 synthetic donors, and live updates over Server-Sent Events.
- EventX (Node.js, Express, MongoDB): 30+ REST endpoints with JWT and bcrypt auth, and Razorpay payments with verified webhooks.
- He tests what he ships (pytest, Vitest, GitHub Actions) and has solved 250+ DSA problems on LeetCode.

## Project: HireLens — Smart Resume Screener
keywords: hirelens, resume, screener, screening, llm, ai, fastapi, pydantic, pii, redaction, blind, gemini, benchmark, pytest, candidate
HireLens is an explainable AI resume screener built with Python, FastAPI, Pydantic, SQLite, PyPDF and python-docx, using an LLM API (Google Gemini).
- Scores a resume against a job description and explains matched skills, missing skills and the shortlist decision.
- Blind Screening mode removes the name and contact details (PII redaction) before any model call.
- Model output is validated against a strict JSON schema; the final decision is computed in code, not by the model.
- Matched all 25 shortlist labels in a synthetic benchmark at 2.5 s median latency and about $1.70 per 1,000 resumes.
- The benchmark caught a bias against overqualified candidates, which was fixed in the prompt. The code is covered by 70 pytest tests run in CI.

## Project: RaktSetu — Emergency Blood Donor Matching
keywords: raktsetu, rakt, setu, blood, donor, emergency, matching, sse, server-sent, geospatial, mongodb, realtime, real-time, vitest
RaktSetu is a deployed full-stack platform (TypeScript, React, Node.js, Express.js, MongoDB). Live at raktsetu-pranav.vercel.app.
- Alerts compatible donors in widening waves (5 to 50 km) and shows acceptances to the requester live over Server-Sent Events.
- Prevents over-booking with atomic MongoDB updates: 50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48.
- Finds nearby eligible donors with MongoDB geospatial queries (312 ms p95 across 100,000 synthetic donors, local benchmark) and ranks them on 5 factors.
- Secured with WhatsApp OTP login, rate limiting and signature-verified, idempotent webhooks; tested with Vitest in a GitHub Actions pipeline.

## Project: EventX — Event Management Platform
keywords: eventx, event, events, management, razorpay, payment, payments, jwt, bcrypt, pdf-lib, certificate, express, rest, endpoints
EventX is a full-stack event management platform built with React, Node.js, Express and MongoDB.
- 30+ REST endpoints with JWT and bcrypt authentication.
- Razorpay payment integration for paid registrations.
- Automated certificate generation with pdf-lib.

## Top AI Projects
keywords: top, ai, projects, best, llm, machine learning, ml, applied
His main applied AI work:
1. HireLens / Smart Resume Screener — explainable LLM screening with blind PII redaction, strict JSON schemas, a 25-label benchmark and 70 pytest tests.
2. This portfolio's own assistant: a small RAG system that retrieves from a markdown knowledge file and answers with Groq.

## Certifications and Achievements
keywords: certifications, certificates, certified, oracle, java, aws, amazon, cloud, architecting, cloudformation, leetcode, achievements, awards
- Oracle Certified Foundations Associate, Java (July 2026).
- AWS Academy Cloud Architecting, plus an AWS CloudFormation skill badge.
- Solved 250+ data structures and algorithms problems on LeetCode.

## Contact and Availability
keywords: contact, email, hire, hiring, available, availability, reach, linkedin, github, resume, cv, open, roles, job, internship
Pranav is open to software engineering and AI engineering roles and internships. The best way to reach him is by email (the "Copy email" and "Let's talk" buttons on the site). His GitHub is github.com/saipranav-2805 and his resume can be downloaded from the site.

## Location and Time Zone
keywords: location, based, where, live, city, vadodara, gujarat, india, timezone, time, ist, remote, relocate
Pranav is based in Vadodara, Gujarat, India (IST, UTC+5:30) and studies at VIT-AP University in Amaravati, Andhra Pradesh.

## Hobbies and Interests
keywords: hobbies, interests, fun, free time, personal, guitar, football, real madrid, movies, marvel, nolan, sci-fi, gaming, lo-fi, music, sports
Outside of code, Pranav plays football and is a Real Madrid fan. He loves Marvel superhero films and Christopher Nolan-style sci-fi, games to unwind, keeps lo-fi playing while he codes, plays acoustic guitar, and tinkers with Raspberry Pi and small electronics projects.

## This Portfolio Website
keywords: website, portfolio, site, built, 3d, room, three, chatbot, how
This site is built with Next.js (App Router), TypeScript, Tailwind CSS, GSAP with ScrollTrigger, Framer Motion and Lenis, with a hand-written WebGL fluid-ink hero and a Catppuccin theme engine (4 flavours, 14 accents). The 3D Developer Room uses React Three Fiber and Drei and is generated procedurally. The chatbot retrieves from a markdown knowledge base and uses Groq (Llama 3.3 70B) when configured, with a local fallback.
