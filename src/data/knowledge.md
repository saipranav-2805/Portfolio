# Sai Pranav Yellaram — Knowledge Base

<!-- The chatbot answers ONLY from this file. Each "##" section is one retrievable chunk.
     Facts come from the résumé and from the two project repositories. If a project or the résumé
     changes, change this file to match. "keywords:" lines only help the local retriever. -->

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
keywords: stack, tech, skills, languages, tools, technologies, frameworks, summarize, summary, java, python, typescript, javascript, sql, react, node, express, fastapi, rest, sse, jwt, gemini, prompt, pydantic, structured, evaluation, rag, langgraph, retrieval, docker, mongodb, sqlite, git, actions, pytest, vitest, backend, ai
Source: résumé (Technical Skills).
- Languages: Java, Python, TypeScript, JavaScript, SQL.
- Backend and web: Node.js, Express.js, FastAPI, REST APIs, JWT, React.
- AI: Retrieval-Augmented Generation (RAG) and LangGraph (used in the PDF chatbot), prompt engineering, Pydantic.
- Databases and tools: MongoDB, SQLite, Docker, Git, GitHub Actions, CI/CD, pytest. GitHub Actions only runs the tests; it does not deploy anything. Vercel and Render are connected to GitHub and deploy on their own when main changes. Docker was used during RaktSetu's development; the deployed version runs on Render and Vercel without it.

## Why Hire Me: Fit for SWE and AI Roles
keywords: hire, why, should, fit, swe, software, engineer, engineering, ai, role, roles, strengths, strongest, value, recruit, choose, good, candidate
Source: résumé.
Why Pranav fits a software engineering or applied-AI role, in his own facts:
- HireLens (Python, FastAPI, Google Gemini API, Pydantic, SQLite): schema-validated model output with the final decision computed in code, blind mode that removes name and contact details before any model call, all 25 shortlist labels matched in a synthetic benchmark at 2.5 s median latency, and 70+ pytest tests run in CI.
- RaktSetu (TypeScript, React, Node.js, Express.js, MongoDB): atomic MongoDB updates (50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48), geospatial donor search at 312 ms p95 across 100,000 synthetic donors (local benchmark), and live updates over Server-Sent Events.
- PDF chatbot (TypeScript, Next.js, LangGraph, Ollama): retrieval-augmented generation over uploaded PDFs with models that run locally.
- He tests what he ships (pytest, Vitest, GitHub Actions), and he has solved 250+ data structures and algorithms problems on LeetCode.

## Project: HireLens — Explainable AI Resume Screener
keywords: hirelens, resume, screener, screening, architecture, walk, through, design, llm, ai, fastapi, pydantic, schema, pii, redaction, blind, gemini, benchmark, pytest, candidate, bias
Source: résumé.
HireLens is an explainable AI resume screener built with Python, FastAPI, the Google Gemini API, Pydantic and SQLite. It has a live demo (hosted on Render) and its code is on GitHub (github.com/saipranav-2805/hirelens).
- Built and deployed an LLM application that scores a resume against a job description and explains the matched skills, missing skills and shortlist decision.
- Architecture: a FastAPI service calls the Gemini API; every reply from the model is checked against a fixed format with Pydantic, Gemini gives the match score from 1 to 10, and the code (not the model) makes the final shortlist decision by applying a cutoff: 7 or more is shortlisted. Blind mode removes name and contact details before any model call.
- Matched all 25 shortlist labels in a synthetic benchmark, at 2.5 s median latency and about $1.70 per 1,000 resumes.
- Used the benchmark to catch a bias against overqualified candidates and fixed the prompt; the code is covered by 70+ pytest tests run in CI.
- Limits: the benchmark is small and uses made-up resumes, and the prompt was tuned on the same cases, so it is a sanity check rather than proof of accuracy on real hiring.

## Project: RaktSetu — Emergency Blood Donor Matching
keywords: raktsetu, rakt, setu, blood, donor, emergency, matching, architecture, sse, server-sent, geospatial, 2dsphere, geonear, mongodb, realtime, real-time, overbooking, atomic, vitest, otp, login, sign-in, email, simulated, security, donors, real, fake, whatsapp, sms, wave, units
Source: résumé.
RaktSetu is an emergency blood donor matching platform built with TypeScript, React, Node.js, Express.js and MongoDB. It is live at raktsetu-pranav.vercel.app and its code is on GitHub (github.com/saipranav-2805/Rakt-Setu).
- Built and deployed a full-stack platform that emails compatible donors in widening circles (5 to 50 km) and shows acceptances to the requester live over Server-Sent Events.
- Prevented over-booking with atomic MongoDB updates: 50 simultaneous accepts for 2 units confirmed exactly 2 and waitlisted 48. How it works: one database update adds a confirmed unit only while confirmed units are below the units needed, so two donors can't take the same slot.
- Searched nearby eligible donors with MongoDB geospatial queries (a 2dsphere index with $geoNear; 312 ms p95 across 100,000 synthetic donors in a local benchmark, meaning 95 out of 100 searches finished within 312 ms) and ranked them on 5 factors.
- Sign-in (login) has no password: the user enters a mobile number and email, and gets a six-digit one-time code by email. Signed-in requests are authenticated with JWT. Requests are rate limited, and five wrong tries lock the code. Donor alerts also go by email; SMS and WhatsApp are not used.
- Tested with Vitest in a GitHub Actions pipeline.
- The donors in the public demo are simulated, not real people. There is no real donor base yet.

## Project: PDF Chatbot — Question Answering with RAG
keywords: pdf, chatbot, rag, retrieval, augmented, generation, langgraph, langchain, ollama, embeddings, chunks, vector, local, offline, document
Source: project repository (not on the résumé).
The PDF chatbot answers questions about uploaded PDFs using retrieval-augmented generation (RAG). It is built with TypeScript, Next.js, LangGraph and Ollama, and its code is on GitHub (github.com/saipranav-2805/local-pdf-rag-chatbot). It runs locally and has no live demo.
- How it works: the PDF is split into overlapping chunks, each chunk is turned into an embedding (a list of numbers that captures meaning), the closest chunks to a question are fetched, and a local model writes the answer from them.
- LangGraph runs the steps: it first decides whether the question needs the document, then either searches it or answers directly.
- Fixed wrong answers on long PDFs by splitting documents into chunks of about 1,000 characters with a 200-character overlap, and fetching 8 chunks per question instead of 5.
- It is adapted from an open-source LangChain template by Mayo Oshin, not written from scratch. Uploaded documents are kept in memory, so a restart clears them.

## Project: EventX — Event Management Side Project
keywords: eventx, event, events, management, certificate, express, side, project
Source: EventX repository (a side project, not on the résumé).
EventX is an early side project for running events: creating events, registering attendees and issuing PDF certificates. It is built with React, Node.js, Express and MongoDB, and its code is on GitHub (github.com/saipranav-2805/eventX).
- It has 22 REST endpoints, JWT sign-in with bcrypt password hashing, and certificates generated on the server with pdf-lib.
- Payments are an unfinished test integration, so it should not be described as a working payment system.

## How AI Tools Were Used
keywords: claude, copilot, chatgpt, assistant, assisted, generated, wrote, yourself, himself, alone, help, authorship, versus, ownership
Pranav used Claude as an AI assistant on HireLens, RaktSetu and this website. It helped with research, parts of the code, tests and documentation. He owns the projects. He decides what gets built and what ships, and he answers for how it works.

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
Outside of code, Pranav plays football, and he supports Real Madrid. He loves Marvel superhero films and Christopher Nolan-style sci-fi, and games to unwind. He keeps lo-fi playing while he codes. He plays acoustic guitar and he tinkers with Raspberry Pi and small electronics.

## This Portfolio Website
keywords: website, portfolio, site, built, 3d, room, three, chatbot, how
This site is built with Next.js (App Router), TypeScript, Tailwind CSS, GSAP with ScrollTrigger, Framer Motion and Lenis, with a hand-written WebGL fluid-ink hero and a Catppuccin theme engine. The 3D room uses React Three Fiber and is generated procedurally in code. The chatbot retrieves sections of a markdown knowledge base (kept in line with the résumé) and answers with an LLM through Groq, with a local fallback.
