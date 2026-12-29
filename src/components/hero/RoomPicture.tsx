"use client";

import { gsap } from "gsap";
import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * A still of the 3D room behind the first screen. Its box keeps the picture's 16:9 shape and always covers the
 * section, so the second monitor picture (placed in percentages) stays exactly on the screen.
 * With a mouse, the picture shifts slightly as the pointer moves.
 */
export default function RoomPicture() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 1.4, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 1.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      if (window.scrollY > window.innerHeight) return;
      x((0.5 - e.clientX / window.innerWidth) * 26);
      y((0.5 - e.clientY / window.innerHeight) * 16);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div className="room-picture absolute inset-0 overflow-hidden">
      <div ref={box} className="room-picture-box">
        <Image
          src="/room/desk.webp"
          alt="My desk in the 3D room: a monitor showing RaktSetu, a black hole poster, a white Madrid football shirt and an acoustic guitar"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 1023px) 200vw, 115vw"
          className="object-cover"
        />
        <Image src="/room/monitor.webp" alt="" width={328} height={246} loading="eager" className="room-monitor" />
      </div>
    </div>
  );
}
