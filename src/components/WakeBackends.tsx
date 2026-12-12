"use client";

import { useEffect } from "react";
import { wakeBackends } from "@/lib/wake";

/** Starts warming the free-tier demo backends shortly after landing, once the first paint is done. */
export default function WakeBackends() {
  useEffect(() => {
    const t = window.setTimeout(wakeBackends, 1200);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
