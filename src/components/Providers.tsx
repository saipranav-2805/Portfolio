"use client";

import { MotionConfig } from "framer-motion";
import Cursor from "@/components/fx/Cursor";
import Grain from "@/components/fx/Grain";
import PortalProvider from "@/components/portal/PortalProvider";
import WakeBackends from "@/components/WakeBackends";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <PortalProvider>
        {children}
        <Grain />
        <Cursor />
        <WakeBackends />
      </PortalProvider>
    </MotionConfig>
  );
}
