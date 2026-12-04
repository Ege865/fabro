import Image from "next/image";
import curve from "@/assets/curve.webp";
import steps from "@/assets/steps.webp";

/**
 * Vector stand-ins for the 3D renders in the reference screens: same subject,
 * palette and placement, drawn in SVG/CSS so they stay sharp and light.
 */

const lav = { a: "#f1eaf6", b: "#cdb6ea", c: "#8b67c4", d: "#4a2c72" };

export function RibbonVisual() {
  return (
    <svg viewBox="0 0 320 260" className="absolute -right-6 top-1/2 h-[120%] -translate-y-1/2" aria-hidden>
      <defs>
        <linearGradient id="rb1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lav.a} />
          <stop offset="0.5" stopColor={lav.b} />
          <stop offset="1" stopColor={lav.d} />
        </linearGradient>
        <linearGradient id="rb2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor={lav.c} />
        </linearGradient>
      </defs>
      <path d="M60 230C40 150 110 70 200 60s120 60 90 120-130 60-150 10 40-90 90-70" fill="none" stroke="url(#rb1)" strokeWidth="46" strokeLinecap="round" opacity="0.9" />
      <path d="M60 230C40 150 110 70 200 60s120 60 90 120-130 60-150 10 40-90 90-70" fill="none" stroke="url(#rb2)" strokeWidth="14" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

export function ChartVisual() {
  return (
    <svg viewBox="0 0 300 220" className="absolute right-6 top-6 h-[78%]" aria-hidden>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lav.c} stopOpacity="0.35" />
          <stop offset="1" stopColor={lav.c} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[40, 80, 120, 160].map((y) => (
        <line key={y} x1="20" x2="290" y1={y} y2={y} stroke="#e4d9e2" strokeWidth="1" />
      ))}
      <path d="M20 190 L60 170 L95 178 L130 140 L165 150 L200 105 L235 115 L265 60 L290 20 V210 H20Z" fill="url(#cv)" />
      <path d="M20 190 L60 170 L95 178 L130 140 L165 150 L200 105 L235 115 L265 60 L290 20" fill="none" stroke={lav.d} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="290" cy="20" r="6" fill={lav.d} />
    </svg>
  );
}

export function PhotoVisual({ variant = "curve" }: { variant?: "curve" | "steps" }) {
  return (
    <div className="absolute inset-0">
      <Image src={variant === "curve" ? curve : steps} alt="" fill sizes="40vw" className="object-cover grayscale-[35%]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#f5efed] via-[#f5efed]/40 to-transparent" />
    </div>
  );
}

export function BrandCardVisual({ name = "Nova" }: { name?: string }) {
  return (
    <div className="absolute right-[12%] top-1/2 -translate-y-1/2 [perspective:700px]">
      <div className="grid h-36 w-44 place-items-center rounded-[22px] bg-gradient-to-br from-[#2a2330] via-[#1b171d] to-[#0f0c10] shadow-[0_30px_50px_-20px_rgba(30,15,40,0.6)] [transform:rotateY(-24deg)_rotateX(14deg)_rotateZ(-8deg)] sm:h-44 sm:w-52">
        <div className="text-center">
          <svg viewBox="0 0 24 24" className="mx-auto size-8 text-[#a88ad8]" aria-hidden>
            <path d="M12 2c.5 5 4.5 9 10 10-5.5 1-9.5 5-10 10-.5-5-4.5-9-10-10 5.5-1 9.5-5 10-10Z" fill="currentColor" />
          </svg>
          <p className="mt-2 max-w-[10.5rem] px-2 font-display text-[1.35rem] leading-tight text-[#efe6f6] sm:text-[1.55rem]">{name}</p>
        </div>
      </div>
    </div>
  );
}

export function LaptopVisual() {
  return (
    <svg viewBox="0 0 320 230" className="absolute -right-4 bottom-2 h-[95%]" aria-hidden>
      <defs>
        <linearGradient id="lp-s" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2131" />
          <stop offset="1" stopColor="#5e3f8e" />
        </linearGradient>
        <linearGradient id="lp-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9d3d6" />
          <stop offset="1" stopColor="#a39ca1" />
        </linearGradient>
      </defs>
      <path d="M95 30 L285 12 L300 150 L110 170Z" fill="#1c181d" />
      <path d="M103 37 L280 20 L293 144 L117 162Z" fill="url(#lp-s)" />
      <path d="M125 60 L200 53 M125 75 L180 70 M125 92 L235 82" stroke="#e8dcf4" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d="M110 170 L300 150 L318 170 L95 196Z" fill="url(#lp-b)" />
      <path d="M95 196 L318 170 L318 176 L97 202Z" fill="#8c8489" />
    </svg>
  );
}

export function SocialVisual() {
  const tile = "absolute grid size-12 place-items-center rounded-[14px] shadow-[0_14px_30px_-12px_rgba(40,20,40,0.35)] sm:size-14";
  return (
    <div className="absolute inset-0">
      <span className={`${tile} right-[18%] top-[12%] rotate-[6deg] bg-white`}>
        <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
          <defs>
            <linearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#f9b043" />
              <stop offset="0.5" stopColor="#e1306c" />
              <stop offset="1" stopColor="#833ab4" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="18" height="18" rx="5" fill="url(#ig)" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="17" cy="7" r="1.1" fill="#fff" />
        </svg>
      </span>
      <span className={`${tile} right-[44%] top-[36%] -rotate-[8deg] bg-[#0a66c2]`}>
        <span className="font-sans text-[1.4rem] font-bold text-white">in</span>
      </span>
      <span className={`${tile} right-[14%] top-[44%] -rotate-[4deg] bg-[#111]`}>
        <span className="text-[1.3rem] font-semibold text-white">𝕏</span>
      </span>
      <span className={`${tile} right-[30%] top-[70%] rotate-[10deg] bg-white`}>
        <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#ff0000" />
          <path d="M10 9v6l5-3z" fill="#fff" />
        </svg>
      </span>
    </div>
  );
}

export function PawnVisual() {
  return (
    <svg viewBox="0 0 200 260" className="absolute right-[10%] bottom-0 h-[105%]" aria-hidden>
      <defs>
        <linearGradient id="pw" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ece4f4" />
          <stop offset="0.55" stopColor="#c3b0e0" />
          <stop offset="1" stopColor="#7d62ad" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="246" rx="78" ry="10" fill="#3a2a46" opacity="0.18" />
      <path d="M40 240h120c0-14-10-20-24-22l-6-40c14-4 22-10 22-20 0-8-10-12-20-14 10-10 16-22 16-36a28 28 0 0 0-56 0c0 14 6 26 16 36-10 2-20 6-20 14 0 10 8 16 22 20l-6 40c-14 2-24 8-24 22Z" fill="url(#pw)" />
    </svg>
  );
}

export function BarsVisual({ className = "absolute right-[8%] bottom-0 h-[92%]" }: { className?: string }) {
  const bars = [60, 95, 120, 150, 190];
  return (
    <svg viewBox="0 0 220 220" className={className} aria-hidden>
      <defs>
        <linearGradient id="bf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9b4ea" />
          <stop offset="1" stopColor="#7f62b4" />
        </linearGradient>
        <linearGradient id="bs" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a7fcf" />
          <stop offset="1" stopColor="#4a2c72" />
        </linearGradient>
      </defs>
      {bars.map((h, i) => {
        const x = 14 + i * 40;
        return (
          <g key={i}>
            <path d={`M${x} ${215 - h} l22 -8 l10 6 v${h} l-10 0 h-22Z`} fill="url(#bs)" />
            <rect x={x} y={215 - h} width="22" height={h} fill="url(#bf)" />
            <path d={`M${x} ${215 - h} l10 -6 h22 l-10 6Z`} fill="#e6dcf3" />
          </g>
        );
      })}
    </svg>
  );
}

/* Small illustrations for the "next steps" cards on the dashboard. */
export function TypeIllustration() {
  return (
    <span className="pointer-events-none absolute bottom-1 right-3 bg-gradient-to-b from-[#c8b3e8] to-[#5e3f8e] bg-clip-text font-display text-[3.6rem] font-semibold leading-none text-transparent" aria-hidden>
      Aa
    </span>
  );
}
export function LaptopIllustration() {
  return (
    <svg viewBox="0 0 120 80" className="pointer-events-none absolute bottom-0 right-1 h-20" aria-hidden>
      <path d="M30 6 L112 2 L116 58 L34 64Z" fill="#141114" />
      <path d="M34 64 L116 58 L120 66 L26 74Z" fill="#b9b2b6" />
    </svg>
  );
}
export function BarsIllustration() {
  return <BarsVisual className="pointer-events-none absolute bottom-1 right-2 h-20" />;
}
