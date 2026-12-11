"use client";

import { Select } from "@react-three/postprocessing";
import type { ThreeEvent } from "@react-three/fiber";
import { roomStore, useRoom } from "../store";
import type { StationId } from "../stations";

/** Makes its children one clickable station: hover outline, pointer cursor, click to focus. */
type V3 = [number, number, number];

export default function Station({ id, children, position, rotation }: { id: StationId; children: React.ReactNode; position?: V3; rotation?: V3 }) {
  const hovered = useRoom((s) => s.hovered === id);
  const focused = useRoom((s) => s.focused === id);
  const outline = useRoom((s) => s.tier === "high");

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    roomStore.set({ hovered: id });
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    if (roomStore.get().hovered === id) roomStore.set({ hovered: null });
    document.body.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    roomStore.set({ focused: id });
  };

  return (
    <group position={position} rotation={rotation} onPointerOver={over} onPointerOut={out} onClick={click}>
      <Select enabled={outline && hovered && !focused}>{children}</Select>
    </group>
  );
}
