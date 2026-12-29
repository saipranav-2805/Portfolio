import fs from "node:fs";
import path from "node:path";
import { projects } from "@/data/profile";
import ProjectList from "./ProjectList";

const EXTS = ["webp", "jpg", "jpeg", "png", "avif"];

/** Picks up real screenshots dropped in public/projects/01.webp, 02.webp …; generated visuals otherwise. */
function findImage(index: string): string | null {
  for (const ext of EXTS) {
    const rel = `/projects/${index}.${ext}`;
    if (fs.existsSync(path.join(process.cwd(), "public", rel))) return rel;
  }
  return null;
}

export default function Projects() {
  const images = Object.fromEntries(projects.map((p) => [p.index, findImage(p.index)]));
  return <ProjectList images={images} />;
}
