import type { Metadata } from "next";
import RoomExperience from "@/components/room/RoomExperience";

export const metadata: Metadata = {
  title: "3D Developer Room — Sai Pranav Yellaram",
  description: "A late-night 3D studio: click the monitor, laptop, shelf, window and guitar corner to explore Pranav's projects, stack and story.",
};

export default function RoomPage() {
  return <RoomExperience />;
}
