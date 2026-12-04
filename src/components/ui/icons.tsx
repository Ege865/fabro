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

/* Module and UI icons used by the redesigned home page */
export const Bulb = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M7.5 14.5h5M8 17h4M10 2.75a5.25 5.25 0 0 0-3 9.56V14h6v-1.69a5.25 5.25 0 0 0-3-9.56Z" /></svg>
);
export const BarChart = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 16V10M8.5 16V5M13 16v-8M17 16V3.5M2.5 16.5h15" /></svg>
);
export const FileText = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M11.5 2.75H5.75A1.25 1.25 0 0 0 4.5 4v12a1.25 1.25 0 0 0 1.25 1.25h8.5A1.25 1.25 0 0 0 15.5 16V6.75Z" /><path d="M11.5 2.75v4h4M7.5 10.5h5M7.5 13.5h5" /></svg>
);
export const Palette = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 2.75a7.25 7.25 0 1 0 0 14.5c1.1 0 1.5-.9 1.1-1.7-.5-1 .2-2.05 1.3-2.05h1.6a3.25 3.25 0 0 0 3.25-3.25c0-4.1-3.25-7.5-7.25-7.5Z" /><circle cx="6.5" cy="9" r=".9" fill="currentColor" /><circle cx="9" cy="6" r=".9" fill="currentColor" /><circle cx="13" cy="6.5" r=".9" fill="currentColor" /></svg>
);
export const Monitor = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="2.75" y="3.5" width="14.5" height="10" rx="1.5" /><path d="M7 17h6M10 13.5V17" /></svg>
);
export const Megaphone = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3 8.25v3.5a1 1 0 0 0 1 1h2l6.5 3.5V3.75L6 7.25H4a1 1 0 0 0-1 1ZM6.5 12.75l1 4M15.5 7.5a3 3 0 0 1 0 5" /></svg>
);
export const Users = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="7.5" cy="7" r="2.75" /><path d="M2.75 16.25c.5-2.6 2.4-4 4.75-4s4.25 1.4 4.75 4M13 4.5a2.5 2.5 0 0 1 0 5M14.5 12.5c1.4.4 2.4 1.6 2.75 3.75" /></svg>
);
export const TrendUp = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3 15.5 8 10.5l3 3 6-6.5M12.5 7h4.5v4.5" /></svg>
);
export const Bell = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.25 1.75H3.75ZM8.25 17a1.9 1.9 0 0 0 3.5 0" /></svg>
);
export const HomeIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3.5 9 10 3.5 16.5 9v7a.75.75 0 0 1-.75.75H12v-4.5H8v4.5H4.25A.75.75 0 0 1 3.5 16Z" /></svg>
);
export const Briefcase = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="2.75" y="6" width="14.5" height="10.25" rx="1.5" /><path d="M7.25 6V4.5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1V6M2.75 10.5h14.5" /></svg>
);
export const Wrench = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12.5 3.25a4 4 0 0 0-3.9 5.1l-5.35 5.35a1.5 1.5 0 0 0 2.1 2.1l5.35-5.35a4 4 0 0 0 5.1-3.9l-2.3 2.3-2.2-.6-.6-2.2Z" /></svg>
);
export const ListCheck = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="3" y="3" width="14" height="14" rx="2" /><path d="m6.5 10 2.25 2.25L13.5 7.5" /></svg>
);
export const PieChart = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 2.75v7.25h7.25A7.25 7.25 0 1 1 10 2.75Z" /><path d="M12.5 2.9a7.3 7.3 0 0 1 4.6 4.6H12.5Z" /></svg>
);
export const Settings = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="10" cy="10" r="2.5" /><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" /></svg>
);
export const Rocket = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M11.5 3.5c2.5-.9 4.4-.8 5-.2.6.6.7 2.5-.2 5L12 12.6 7.4 8Zm-4.1 4.5L4.5 8.3 3 11l3 1M12 12.6l-.3 2.9-2.7 1.5-1-3M7.5 12.5 4 16" /></svg>
);
export const Globe = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="10" cy="10" r="7.25" /><path d="M2.75 10h14.5M10 2.75c2 2 3 4.4 3 7.25s-1 5.25-3 7.25c-2-2-3-4.4-3-7.25s1-5.25 3-7.25Z" /></svg>
);
export const Heart = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M10 16.5S3 12.6 3 7.75A3.75 3.75 0 0 1 10 5.9a3.75 3.75 0 0 1 7 1.85c0 4.85-7 8.75-7 8.75Z" /></svg>
);
export const ChevronDown = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="m5.5 8 4.5 4.5L14.5 8" /></svg>
);
export const ChevronLeft = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 5.5 7.5 10l4.5 4.5" /></svg>
);
export const ChevronRight = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="m8 5.5 4.5 4.5L8 14.5" /></svg>
);
export const PaperPlane = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M17.25 2.75 2.75 9l5.5 2.25L10.5 17l6.75-14.25ZM8.25 11.25l4.5-4.5" /></svg>
);
export const Receipt = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4.5 2.75h11v14.5l-2-1.25-1.75 1.25L10 16l-1.75 1.25L6.5 16l-2 1.25ZM7.5 7h5M7.5 10h5M7.5 13h3" /></svg>
);
export const Landmark = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M3 7.5 10 3.5l7 4M4.5 8.5v6M8 8.5v6M12 8.5v6M15.5 8.5v6M3 16.5h14" /></svg>
);
