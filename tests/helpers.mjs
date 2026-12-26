import { spawn } from "node:child_process";
import { once } from "node:events";
import http from "node:http";
import net from "node:net";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const listen = async (server) => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
};
async function freePort() {
  const s = net.createServer();
  const port = await listen(s);
  s.close();
  await once(s, "close");
  return port;
}

/** Stands in for Groq. A tag in the question picks how it behaves. */
export async function fakeGroq() {
  const calls = [];
  const server = http.createServer(async (req, res) => {
    let body = "";
    for await (const c of req) body += c;
    calls.push(JSON.parse(body));
    const q = calls.at(-1).messages.at(-1).content;
    if (q.includes("[busy]")) {
      res.writeHead(429, { "content-type": "application/json", "retry-after": "30" });
      return res.end('{"error":{"message":"rate limited"}}');
    }
    res.writeHead(200, { "content-type": "text/event-stream" });
    const say = (content, finish_reason = null) => res.write(`data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason }] })}\n\n`);
    if (q.includes("[silent]")) return res.flushHeaders();
    say("LIVE ");
    if (q.includes("[stall]")) return;
    if (q.includes("[drop]")) return setTimeout(() => res.destroy(), 100);
    if (q.includes("[cut]")) return res.end();
    say("ANSWER");
    say("", "stop");
    res.end("data: [DONE]\n\n");
  });
  const port = await listen(server);
  return { url: `http://127.0.0.1:${port}`, calls, stop: () => (server.closeAllConnections(), server.close()) };
}

/** Starts the already-built site (`npm run build` first). */
export async function startSite(env) {
  const port = await freePort();
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { cwd: root, env: { ...process.env, ...env } });
  let output = "";
  child.stdout.on("data", (d) => (output += d));
  child.stderr.on("data", (d) => (output += d));
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    try {
      await fetch(`${url}/robots.txt`);
      break;
    } catch {
      if (i > 150 || child.exitCode !== null) throw new Error(`The site didn't start. Did you run "npm run build"?\n${output}`);
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  return { url, output: () => output, stop: () => child.kill() };
}
