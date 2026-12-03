import type { SVGProps } from "react";

/** One stroke family, 1.5px at 20px. Icons are used sparingly and never decoratively. */
type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 18): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
});

export const ArrowRight = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 10h12M11 5l5 5-5 5" /></svg>
);
export const ArrowUpRight = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M6 14 14 6M7 6h7v7" /></svg>
);
export const ArrowLeft = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M16 10H4M9 5l-5 5 5 5" /></svg>
);
export const Check = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>
);
export const Plus = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 4v12M4 10h12" /></svg>
);
export const Minus = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 10h12" /></svg>
);
export const Close = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 5l10 10M15 5 5 15" /></svg>
);
export const Menu = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3 7h14M3 13h14" /></svg>
);
export const Play = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="10" cy="10" r="7.25" /><path d="m8.5 7.3 4 2.7-4 2.7z" fill="currentColor" /></svg>
);
export const Spark = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 2.5c.4 3.9 3.6 7.1 7.5 7.5-3.9.4-7.1 3.6-7.5 7.5-.4-3.9-3.6-7.1-7.5-7.5 3.9-.4 7.1-3.6 7.5-7.5Z" /></svg>
);
export const Send = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 16V4M5 9l5-5 5 5" /></svg>
);
export const Download = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M4 16.5h12" /></svg>
);
export const Pencil = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12.5 4.5 15.5 7.5M4 16l1-4 8.5-8.5 3 3L8 15z" /></svg>
);
export const Print = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M6 7V3.5h8V7M6 14H4.5A1.5 1.5 0 0 1 3 12.5v-4A1.5 1.5 0 0 1 4.5 7h11A1.5 1.5 0 0 1 17 8.5v4a1.5 1.5 0 0 1-1.5 1.5H14M6 11.5h8v5H6z" /></svg>
);
export const Trash = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 6h12M8 6V4h4v2M5.5 6l.7 10h7.6l.7-10" /></svg>
);
export const Copy = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="7" y="7" width="9" height="9" rx="1.5" /><path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7" /></svg>
);
export const Refresh = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M15.5 8A6 6 0 0 0 4.7 6.5M4.5 12a6 6 0 0 0 10.8 1.5M15.5 3.5V8H11M4.5 16.5V12H9" /></svg>
);
export const Eye = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z" /><circle cx="10" cy="10" r="2.2" /></svg>
);
export const EyeOff = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3 3l14 14M8.3 5.2A7.8 7.8 0 0 1 10 5c4.8 0 7.5 5 7.5 5a13 13 0 0 1-2.1 2.8M5.6 6.6A12.6 12.6 0 0 0 2.5 10s2.7 5 7.5 5a7.4 7.4 0 0 0 3.4-.8" /></svg>
);
export const Lock = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="4.5" y="9" width="11" height="8" rx="1.5" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></svg>
);
export const Logout = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12 6.5 15.5 10 12 13.5M15.5 10H8" /></svg>
);
