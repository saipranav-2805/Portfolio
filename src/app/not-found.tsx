import type { Metadata } from "next";
import Link from "next/link";
import MessagePage, { primaryButton, quietButton } from "@/components/ui/MessagePage";
import { RESUME_URL } from "@/data/profile";

export const metadata: Metadata = { title: "Page not found — Sai Pranav Yellaram" };

export default function NotFound() {
  return (
    <MessagePage
      kicker="404 · page not found"
      title={
        <>
          Nothing lives <em className="text-accent">here.</em>
        </>
      }
      body="The link may be old or mistyped. My projects, stack and contact details are all on the home page."
    >
      <Link href="/" className={primaryButton}>
        Go to the home page
      </Link>
      <a href={RESUME_URL} target="_blank" rel="noreferrer" className={quietButton}>
        Open my résumé
      </a>
    </MessagePage>
  );
}
