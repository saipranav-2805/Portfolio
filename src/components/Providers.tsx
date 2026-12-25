"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import Cursor from "@/components/fx/Cursor";
import Grain from "@/components/fx/Grain";
import PortalProvider from "@/components/portal/PortalProvider";
import WakeBackends from "@/components/WakeBackends";

const motionFeatures = () => import("@/components/motion/motionFeatures").then((mod) => mod.default);

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={motionFeatures}>
      <MotionConfig reducedMotion="user">
        <PortalProvider>
          {children}
          <Grain />
          <Cursor />
          <WakeBackends />
        </PortalProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
