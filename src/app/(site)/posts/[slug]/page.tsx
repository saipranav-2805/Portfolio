import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/sections/Footer";
import { Markdown } from "@/components/ui/Markdown";
import { formatPostDate, getPost, posts } from "@/data/posts";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? { title: `${post.title} — Sai Pranav`, description: post.summary } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <>
      <article className="mx-auto flex max-w-[760px] flex-col px-[var(--gutter)] pt-[clamp(120px,18vh,180px)]">
        <Link href="/#playground" className="inline-flex items-center gap-2 self-start font-mono text-[11px] uppercase tracking-[0.2em] text-ctp-overlay1 transition-colors hover:text-accent">
          <ArrowLeft size={14} /> Back home
        </Link>
        <p className="mt-12 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
          {formatPostDate(post.date)} · {post.readMinutes} min read
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.95] tracking-[-0.03em] text-ctp-text">{post.title}</h1>
        <p className="mt-6 text-[18px] leading-relaxed text-ctp-subtext0">{post.summary}</p>
        <div className="mt-12 border-t border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)] pt-10 text-[17px] leading-[1.75] text-ctp-subtext1">
          <Markdown source={post.body} />
        </div>
      </article>
      <Footer />
    </>
  );
}
