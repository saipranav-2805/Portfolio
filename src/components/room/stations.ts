/** Clickable stations in the 3D room. Units are metres; the back wall is z = -2.5, the left wall x = -3. */

export type StationId = "monitor" | "laptop" | "folder" | "shelf" | "window" | "corner";
type V3 = [number, number, number];

export type Station = {
  id: StationId;
  index: string;
  label: string;
  hint: string;
  camera: V3;
  target: V3;
};

export const OVERVIEW: { camera: V3; target: V3 } = { camera: [2.85, 1.95, 2.55], target: [-0.2, 1.12, -1.75] };

export const STATIONS: Station[] = [
  { id: "monitor", index: "01", label: "Projects", hint: "Monitor", camera: [0.3, 1.27, -0.92], target: [0.3, 1.15, -2.27] },
  { id: "laptop", index: "02", label: "Stack", hint: "Laptop", camera: [1.55, 1.22, -0.95], target: [1.08, 0.92, -1.95] },
  { id: "folder", index: "03", label: "Résumé & contact", hint: "Folder", camera: [-0.2, 1.42, -0.95], target: [-0.42, 0.78, -1.85] },
  { id: "shelf", index: "04", label: "Certs & wins", hint: "Wall shelf", camera: [-1.25, 1.85, -0.35], target: [-1.8, 1.82, -2.45] },
  { id: "window", index: "05", label: "Vadodara, now", hint: "Window & clock", camera: [-0.8, 1.78, 0.95], target: [-3, 1.8, -0.15] },
  { id: "corner", index: "06", label: "Off-screen", hint: "Madrid, films & lo-fi", camera: [0.95, 1.12, 0.62], target: [1.9, 0.95, -1.95] },
];

export const stationById = (id: StationId) => STATIONS.find((s) => s.id === id)!;
