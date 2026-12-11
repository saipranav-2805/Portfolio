"use client";

import { MotionConfig } from "framer-motion";
import Cursor from "@/components/fx/Cursor";
import Grain from "@/components/fx/Grain";
import PortalProvider from "@/components/portal/PortalProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <PortalProvider>
        {children}
        <Grain />
        <Cursor />
      </PortalProvider>
    </MotionConfig>
  );
}
