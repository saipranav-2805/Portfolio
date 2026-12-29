import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatPostDate, posts } from "@/data/posts";
import SpotCard from "@/components/ui/SpotCard";
import Kicker from "./Kicker";

export default function PostsCard() {
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <SpotCard className="flex flex-col gap-4 p-5 md:col-span-2">
      <Kicker right={`${String(posts.length).padStart(2, "0")} ${posts.length === 1 ? "post" : "posts"}`}>Latest writing</Kicker>
      <ul className="flex flex-col">
        {latest.map((p) => (
          <li key={p.slug} className="border-t border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)] first:border-t-0">
            <Link href={`/posts/${p.slug}`} data-cursor="read" className="group grid grid-cols-[1fr_auto] items-start gap-4 py-3.5">
              <span className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">
                  {formatPostDate(p.date)} · {p.readMinutes} min
                </span>
                <span className="text-[16px] leading-snug text-ctp-text transition-colors duration-300 group-hover:text-accent">{p.title}</span>
              </span>
              <ArrowUpRight size={18} className="mt-4 text-ctp-overlay1 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
            </Link>
          </li>
        ))}
      </ul>
    </SpotCard>
  );
}
