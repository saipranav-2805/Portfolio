"use client";

import { Box } from "lucide-react";
import { motion } from "framer-motion";
import { forwardRef, useState } from "react";
import Magnetic from "@/components/ui/Magnetic";
import { usePortal } from "./PortalProvider";

const RING = "Enter the 3D room  •  Enter the 3D room  •  ";

/** The hero's portal trigger: magnetic disc + orbiting type. */
const PortalButton = forwardRef<HTMLDivElement, { size?: number }>(function PortalButton({ size = 176 }, ref) {
  const { go, prefetch } = usePortal();
  const [hover, setHover] = useState(false);

  return (
    <div ref={ref} className="portal-btn" style={{ width: size, height: size }}>
      <Magnetic strength={0.4}>
        <button
          type="button"
          data-cursor="hide"
          aria-label="Enter the 3D developer room"
          onPointerEnter={() => {
            setHover(true);
            prefetch("/room");
          }}
          onPointerLeave={() => setHover(false)}
          onFocus={() => prefetch("/room")}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            go("/room", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
          }}
          className="group relative grid place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          style={{ width: size, height: size }}
        >
          {/* glow */}
          <motion.span
            aria-hidden
            className="absolute inset-[18%] rounded-full blur-2xl"
            style={{ background: "var(--accent)" }}
            animate={{ opacity: hover ? 0.55 : 0.18, scale: hover ? 1.25 : 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
          />
          {/* orbiting type */}
          <svg viewBox="0 0 200 200" className={`portal-ring absolute inset-0 h-full w-full ${hover ? "is-fast" : ""}`} aria-hidden>
            <defs>
              <path id="portal-circle" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
            </defs>
            <circle cx="100" cy="100" r="99" fill="none" stroke="currentColor" strokeOpacity="0.14" />
            <text className="fill-current text-[19px] font-semibold">
              <textPath href="#portal-circle" textLength="512">{RING}</textPath>
            </text>
          </svg>
          {/* core */}
          <motion.span
            className="relative grid place-items-center rounded-full bg-[var(--accent)] text-on-accent"
            style={{ width: size * 0.5, height: size * 0.5 }}
            animate={{ scale: hover ? 1.14 : 1, rotate: hover ? 45 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
          >
            <Box className="h-[30%] w-[30%]" strokeWidth={1.6} />
          </motion.span>
        </button>
      </Magnetic>
    </div>
  );
});

export default PortalButton;
