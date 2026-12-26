"use client";

import { useEffect } from "react";
import { usePortal } from "@/components/portal/PortalProvider";

let swept = false;

/**
 * Runs when a page of the 2D site mounts: opens the portal iris if we came back from the 3D room, and draws the
 * opening ink stroke once per page load. Purely decorative: the page is already visible and usable before this runs.
 */
export default function PageArrival() {
  const { arrive } = usePortal();

  useEffect(() => {
    const viaPortal = arrive();
    const t = window.setTimeout(
      () => {
        if (swept) return;
        swept = true;
        window.dispatchEvent(new Event("ink:sweep"));
      },
      viaPortal ? 850 : 0,
    );
    return () => window.clearTimeout(t);
  }, [arrive]);

  return null;
}
