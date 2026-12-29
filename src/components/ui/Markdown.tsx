import { Fragment, type ReactNode } from "react";

/** Tiny, dependency-free markdown renderer for posts and chat replies (no raw HTML). */

/** Plain text, optionally split into word spans keyed by their character offset, so words
 * already on screen keep their DOM node while streaming and only new words animate in. */
function plain(text: string, offset: number, keyPrefix: string, words: boolean): ReactNode[] {
  if (!words) return [text];
  const out: ReactNode[] = [];
  const re = /\s*\S+\s*|\s+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)))
    out.push(
      <span key={`${keyPrefix}-c${offset + m.index}`} className="chat-word">
        {m[0]}
      </span>
    );
  return out;
}

function inline(text: string, keyPrefix: string, words = false): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+|[a-z0-9-]+\.vercel\.app|github\.com\/[\w-]+)/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(...plain(text.slice(last, m.index), last, keyPrefix, words));
    const tok = m[0];
    const key = `${keyPrefix}-${i++}`;
    if (tok.startsWith("**"))
      out.push(
        <strong key={`${keyPrefix}-c${m.index}`} className={`font-semibold text-ctp-text ${words ? "chat-word" : ""}`}>
          {tok.slice(2, -2)}
        </strong>
      );
    else if (tok.startsWith("`"))
      out.push(
        <code key={key} className="rounded bg-ctp-surface0 px-1.5 py-0.5 font-mono text-[0.85em] text-accent">
          {tok.slice(1, -1)}
        </code>
      );
    else if (tok.startsWith("*")) out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    else if (tok.startsWith("[")) {
      const [, label, href] = /\[([^\]]+)\]\(([^)]+)\)/.exec(tok)!;
      out.push(
        <a key={key} href={href} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
          {label}
        </a>
      );
    } else {
      const href = tok.startsWith("http") ? tok : `https://${tok}`;
      out.push(
        <a key={key} href={href} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
          {tok}
        </a>
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(...plain(text.slice(last), last, keyPrefix, words));
  return out;
}

export function Markdown({ source, compact = false, words = false }: { source: string; compact?: boolean; words?: boolean }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  const gap = compact ? "mt-2" : "mt-4";

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={k++} data-lenis-prevent className={`${gap} overflow-x-auto rounded-xl border border-ctp-surface0 bg-ctp-crust p-4 font-mono text-[13px] leading-relaxed text-ctp-subtext1`}>
          <code>{code.join("\n")}</code>
        </pre>
      );
      continue;
    }
    if (/^#{2,3} /.test(line)) {
      blocks.push(
        <h3 key={k++} className={`${compact ? "mt-3 text-lg font-semibold" : "mt-12 font-display text-3xl italic"} tracking-tight text-ctp-text`}>
          {inline(line.replace(/^#+ /, ""), `h${k}`, words)}
        </h3>
      );
      i++;
      continue;
    }
    if (/^\s*(- |\d+\. )/.test(line)) {
      const ordered = /^\s*\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^\s*(- |\d+\. )/, ""));
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag key={k++} className={`${gap} space-y-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-accent`}>
          {items.map((it, j) => (
            <li key={j}>{inline(it, `l${k}-${j}`, words)}</li>
          ))}
        </ListTag>
      );
      continue;
    }
    if (line.trim() === "") {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() !== "" && !/^(```|#{2,3} |\s*(- |\d+\. ))/.test(lines[i])) para.push(lines[i++]);
    blocks.push(
      <p key={k++} className={blocks.length === 0 ? "" : gap}>
        {inline(para.join(" "), `p${k}`, words)}
      </p>
    );
  }
  return <Fragment>{blocks}</Fragment>;
}
