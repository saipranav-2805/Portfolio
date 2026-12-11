import "server-only";
import type { Chunk } from "@/lib/retrieval";
import type { ChatAction } from "@/lib/chat-protocol";

/* ── first-person voice ──────────────────────────────────────────────────
 * knowledge.md is written in the third person ("Pranav built…") so it stays a neutral
 * source of truth. The offline bot rewrites it into "I built…" with these rules.
 * If you add new phrasing to knowledge.md, check the offline answer reads right. */

const IRREGULAR: Record<string, string> = { is: "am", has: "have", was: "was", does: "do", goes: "go" };

/** Third-person present → first person: "works" → "work", "studies" → "study". Past tense passes through. */
function conjugate(verb: string) {
  if (IRREGULAR[verb]) return IRREGULAR[verb];
  if (verb.length <= 3 || /(ss|us)$/.test(verb)) return verb;
  if (/[^aeiou]ies$/.test(verb)) return verb.slice(0, -3) + "y";
  if (/(ch|sh|x)es$/.test(verb)) return verb.slice(0, -2);
  if (/s$/.test(verb)) return verb.slice(0, -1);
  return verb;
}

export function firstPerson(text: string) {
  return text
    .replace(/Sai Pranav Yellaram \(goes by Pranav\) is an? /g, "I'm Sai Pranav Yellaram (Pranav for short), a ")
    .replace(/(^|[.:!?]\s+|\n[-\d. ]*)Pranav's\b/g, "$1My")
    .replace(/\bPranav's\b/g, "my")
    .replace(/\b(?:Pranav|He|he)\s+([a-z]+)\b/g, (_, v: string) => `I ${conjugate(v)}`)
    .replace(/\band (studies|works|enjoys|lives|builds)\b/g, (_, v: string) => `and ${conjugate(v)}`)
    .replace(/\bHis\b/g, "My")
    .replace(/\bhis\b/g, "my")
    .replace(/\bhimself\b/g, "myself")
    .replace(/\bhim\b/g, "me")
    .replace(/\bI am\b/g, "I'm")
    .replace("(I for short)", "(Pranav for short)");
}

/* ── short offline answers ───────────────────────────────────────────── */

const BULLET = /^(- |\d+\. )/;
const INTRO: [RegExp, string][] = [
  [/education/i, "The short version of my education:"],
  [/tech stack/i, "My stack, in short:"],
  [/certifications/i, "A few things I've earned:"],
  [/hardware/i, "Beyond pure software:"],
];

function firstSentence(prose: string) {
  const m = /^.*?[.!?:](?=\s|$)/.exec(prose);
  return (m ? m[0] : prose).trim();
}

/** One-line lead (rendered as an editorial pull-quote) + the top three points of the best section. */
export function offlineAnswer(chunks: Chunk[]) {
  const c = chunks[0];
  const lines = c.body.split("\n").map((l) => l.trim()).filter(Boolean);
  const prose = lines.filter((l) => !BULLET.test(l)).join(" ");
  const bullets = lines.filter((l) => BULLET.test(l)).map((l) => l.replace(BULLET, ""));

  const lead = prose ? firstSentence(prose) : (INTRO.find(([re]) => re.test(c.heading))?.[1] ?? "Here's the short version:");
  const parts = [lead];
  if (bullets.length) parts.push(bullets.slice(0, 3).map((b) => `- ${b}`).join("\n"));
  else {
    const rest = prose.slice(lead.length).trim();
    if (rest) parts.push(rest.split(/(?<=[.!?])\s+/).slice(0, 2).join(" "));
  }
  return firstPerson(parts.join("\n\n"));
}

/* ── greetings, deflections, follow-ups ─────────────────────────────── */

export const STARTERS = [
  "What's your strongest project?",
  "Are you open to internships?",
  "What's your backend stack?",
  "How did you test HireLens?",
];

const pick = <T,>(list: T[], seed: string) => list[[...seed].reduce((a, ch) => a + ch.charCodeAt(0), 0) % list.length];

export const isGreeting = (q: string) => /^(hi|hello|hey|yo|hola|namaste|sup|good (morning|evening|afternoon))\b/i.test(q.trim()) && q.trim().split(/\s+/).length <= 4;

export const GREETING =
  "Hi! I'm an AI version of Pranav. Ask me about my projects, my stack, my education, or whether I'm free for a role. I only answer from my own notes, so no made-up stories.";

/** "tell me more", "why?", "how does it scale?" — lean on the previous question to retrieve. */
export function isFollowUp(q: string) {
  const s = q.trim();
  return (
    /^(and|also|so|what about|how about|tell me more|more|why|how so|explain|elaborate|go on|details?|really)\b/i.test(s) ||
    (s.split(/\s+/).length <= 10 && /\b(it|that|this|those|these|them|there)\b/i.test(s))
  );
}

/** "are you real?", "is this really Pranav?" — answered honestly, never role-played. */
export const isAreYouReal = (q: string) =>
  /\b(are you (real|human|a bot|an ai|ai|actually|really)|is this (really|actually) (you|pranav|him)|am i (talking|speaking|chatting) (to|with))\b/i.test(q);
export const ARE_YOU_REAL =
  "I'm an AI version of Pranav, answering only from his own notes. The real Pranav reads every email, so if you want the human, that's the fastest way to reach him.";

/** "who are you?", "introduce yourself" — every word is a stopword, so route it to the About section. */
export const isIdentity = (q: string) => /\b(who are you|who is (pranav|he)|introduce yourself|about yourself|about you|your background)\b/i.test(q);

export const isRude = (q: string) =>
  /\b(stupid|dumb|idiot|moron|useless|sucks?|trash|garbage|lazy|worst|incompetent|fraud|fake|loser|hate)\b/i.test(q);

/** Every number here is quoted from knowledge.md — keep them in sync if the notes change. */
const RUDE: { text: string; actions: ChatAction[] }[] = [
  {
    text: "Fair thing to wonder about a stranger. The evidence so far: an **8.79 CGPA**, **250+ LeetCode problems**, and a screener that matched **all 25 benchmark labels**. You be the judge.",
    actions: [{ kind: "project", index: "01", label: "HireLens" }, { kind: "resume" }],
  },
  {
    text: "I'll let the work answer that one: **50 simultaneous accepts for 2 units, exactly 2 confirmed** in RaktSetu, and **70 pytest tests** guarding HireLens in CI. Want the details?",
    actions: [{ kind: "project", index: "03", label: "RaktSetu" }, { kind: "project", index: "01", label: "HireLens" }],
  },
];

const OFF_TOPIC = [
  "Good question, wrong bot. My notes only cover my own work, and I'd rather not guess. Ask me about my projects, my stack, or whether I'm open to internships (I am).",
  "That's outside my notes, and I'd rather say so than make something up. I'm much better on backend systems, LLM pipelines and how I test them.",
  "I'm a portfolio, not a search engine. But ask me about RaktSetu's real-time matching or HireLens's blind screening and I'll happily go deep.",
];

export const rudeReply = (q: string) => pick(RUDE, q);
export const offTopicReply = (q: string) => pick(OFF_TOPIC, q);

/** Two next questions per knowledge section. Each one is checked to retrieve its own section. */
const FOLLOW_UPS: [RegExp, string[]][] = [
  [/^about/i, ["What's your strongest project?", "What's your backend stack?"]],
  [/^education/i, ["What certifications do you have?", "Are you open to internships?"]],
  [/^tech stack/i, ["Have you worked with vector databases?", "How did you test HireLens?"]],
  [/^experience/i, ["Tell me about RaktSetu", "How did you test HireLens?"]],
  [/hirelens/i, ["How does HireLens redact PII?", "What did the benchmark catch?"]],
  [/raktsetu/i, ["How do you stop over-booking donors?", "How fast is the donor search?"]],
  [/eventx/i, ["How did you handle payments in EventX?", "What's your backend stack?"]],
  [/top ai/i, ["How did you test HireLens?", "How does HireLens redact PII?"]],
  [/certifications/i, ["What's your education?", "What's your backend stack?"]],
  [/contact/i, ["Where are you based?", "What's your strongest project?"]],
  [/location/i, ["Are you open to internships?", "What's your strongest project?"]],
  [/hobbies/i, ["What's your strongest project?", "Where are you based?"]],
  [/portfolio website/i, ["How was this portfolio built?", "What's your strongest project?"]],
];

export function followUpsFor(heading: string | undefined, asked: string) {
  const list = (heading && FOLLOW_UPS.find(([re]) => re.test(heading))?.[1]) || STARTERS.slice(0, 2);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").trim();
  return list.filter((q) => norm(q) !== norm(asked));
}
