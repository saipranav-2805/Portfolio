import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { fakeGroq, startSite } from "./helpers.mjs";

let groq, site;
before(async () => {
  groq = await fakeGroq();
  site = await startSite({ GROQ_API_KEY: "test", GROQ_BASE_URL: groq.url, CHAT_FIRST_WORD_MS: "800", CHAT_BETWEEN_WORDS_MS: "500" });
});
after(() => {
  site?.stop();
  groq?.stop();
});

let visitor = 0;
/** Each question comes from a new address unless one is given, so the rate limit only applies where it's tested. */
const post = (body, ip = `10.0.0.${++visitor}`) =>
  fetch(`${site.url}/api/chat`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body });

async function ask(q, ip) {
  const started = Date.now();
  const res = await post(JSON.stringify({ messages: [{ role: "user", content: q }] }), ip);
  assert.equal(res.status, 200);
  const events = (await res.text()).trim().split("\n").map((l) => JSON.parse(l));
  let text = "";
  for (const e of events) {
    if (e.t === "delta") text += e.v;
    if (e.t === "reset") text = "";
  }
  return { text, events, mode: events.findLast((e) => e.t === "meta")?.mode, ms: Date.now() - started };
}

describe("page loading", { concurrency: true }, () => {
  test("the first screen is in the HTML with nothing covering or hiding it", async () => {
    const html = await (await fetch(site.url)).text();
    // the text layer; the decorative ink behind it is allowed to fade in
    const hero = html.slice(html.indexOf("relative z-10 flex min-h-[100svh]"), html.indexOf('id="snapshot"'));
    assert.ok(hero.includes("Sai Pranav") && hero.includes("See my work"), "the name and main button are in the HTML");
    assert.ok(!/aria-label="Loading"|is-loading/.test(html), "no loading screen");
    assert.ok(!/style="[^"]*(opacity:\s*0[;"]|visibility:\s*hidden)/.test(hero), "nothing starts hidden");
  });

  test("the navigation is on screen from the start", async () => {
    const html = await (await fetch(site.url)).text();
    const header = html.match(/<header[^>]*>/)[0];
    assert.doesNotMatch(header, /translateY\(-/);
  });

  test("security headers are sent", async () => {
    const { headers } = await fetch(site.url);
    assert.match(headers.get("content-security-policy"), /frame-ancestors 'none'/);
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(headers.get("x-frame-options"), "DENY");
  });

  test("an unknown page is a styled 404", async () => {
    const res = await fetch(`${site.url}/nope`);
    assert.equal(res.status, 404);
    assert.ok((await res.text()).includes("Go to the home page"));
  });

  // Next streams the first request for an unknown slug, so its status isn't fixed; what matters is what visitors and search engines see.
  test("an unknown post shows the same page and stays out of search results", async () => {
    const html = await (await fetch(`${site.url}/posts/nope`)).text();
    assert.ok(html.includes("Go to the home page") && html.includes("noindex"));
  });
});

const Q = "How does HireLens score a resume?";
const reachedAI = (text) => groq.calls.some((c) => c.messages.at(-1).content.includes(text));

// These don't depend on each other, so they run side by side.
describe("chat", { concurrency: true }, () => {
  test("streams the live answer", async () => {
    const r = await ask(Q);
    assert.equal(r.text, "LIVE ANSWER");
    assert.equal(r.mode, "groq");
  });

  for (const [tag, what] of [
    ["silent", "never starts answering"],
    ["stall", "goes quiet halfway"],
    ["drop", "drops the connection halfway"],
    ["cut", "ends without finishing"],
    ["busy", "says it's too busy"],
  ])
    test(`answers from the notes when the AI ${what}`, async () => {
      const r = await ask(`${Q} [${tag}]`);
      assert.equal(r.mode, "local");
      assert.match(r.text, /HireLens/);
      assert.doesNotMatch(r.text, /LIVE/);
      assert.equal(r.events.at(-1).t, "done");
      assert.ok(r.ms < 6000, `took ${r.ms} ms`);
    });

  test("personal questions never reach the AI", async () => {
    const r = await ask("What salary do you expect?");
    assert.match(r.text, /Email me/);
    assert.ok(!reachedAI("salary"));
  });

  test("oversized requests are refused", async () => {
    const res = await post(JSON.stringify({ messages: [{ role: "user", content: "x".repeat(70_000) }] }));
    assert.equal(res.status, 413);
    assert.ok(!reachedAI("xxxx"));
  });

  test("a full-length conversation is accepted", async () => {
    const messages = Array.from({ length: 8 }, (_, i) => ({ role: i % 2 ? "user" : "assistant", content: "న".repeat(1500) }));
    assert.equal((await post(JSON.stringify({ messages }))).status, 200);
  });

  test("the 13th question in a minute is slowed down", async () => {
    const replies = await Promise.all(Array.from({ length: 13 }, () => ask(Q, "10.9.9.9")));
    assert.equal(replies.filter((r) => /faster than I can think/.test(r.text)).length, 1);
  });

});

describe("chat logs", () => {
  test("logs outcome and timing, but never the question or address", async () => {
    await ask(`${Q} zebra-marker [drop]`, "10.8.8.8");
    const out = site.output();
    const lines = out.split("\n").filter((l) => l.startsWith('{"event":"chat"')).map((l) => JSON.parse(l));
    assert.ok(lines.some((l) => l.outcome === "groq" && l.firstWordMs >= 0 && l.ms >= l.firstWordMs));
    assert.ok(lines.some((l) => l.outcome === "fallback" && l.reason === "timeout"));
    assert.ok(lines.some((l) => l.outcome === "fallback" && l.reason === "http 429"));
    assert.doesNotMatch(out, /zebra-marker|10\.8\.8\.8/);
  });
});
