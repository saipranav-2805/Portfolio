"use client";

import { useEffect } from "react";
import MessagePage, { primaryButton, quietButton } from "@/components/ui/MessagePage";
import { EMAIL } from "@/data/profile";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      kicker="Something broke"
      title={
        <>
          That didn&apos;t <em className="text-accent">load.</em>
        </>
      }
      body={`Trying again usually fixes it. If it doesn't, email me at ${EMAIL} and I'll sort it out.`}
    >
      <button type="button" onClick={retry} className={primaryButton}>
        Try again
      </button>
      {/* a full page load on purpose: it clears whatever state caused the error */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className={quietButton}>
        Go to the home page
      </a>
    </MessagePage>
  );
}
