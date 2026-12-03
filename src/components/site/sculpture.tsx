/**
 * The FABRO monument: an extruded stone arch on a plinth, a curved wall
 * behind it, a lone figure in the opening. Pure SVG, so it is crisp at any
 * size, weighs a few KB and is ours — no stock render.
 */
export function Sculpture({ className = "", animate = true, label = true }: { className?: string; animate?: boolean; label?: boolean }) {
  const front = "M170 600V300A140 140 0 0 1 450 300V600ZM240 600V360A70 70 0 0 1 380 360V600Z";
  const opening = "M240 600V360A70 70 0 0 1 380 360V600Z";
  const steps = Array.from({ length: 10 }, (_, i) => 10 - i); // back to front
  const a = (cls: string) => (animate ? cls : "");

  return (
    <svg viewBox="0 0 660 720" className={className} role="img" aria-label="Taş bir kemerin içinde duran tek bir insan figürü: fikirden gerçeğe geçişi anlatan heykel">
      <defs>
        <linearGradient id="sc-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe9df" />
          <stop offset="0.55" stopColor="#d9d0c2" />
          <stop offset="1" stopColor="#c2b7a6" />
        </linearGradient>
        <linearGradient id="sc-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aa9e8c" />
          <stop offset="1" stopColor="#857967" />
        </linearGradient>
        <linearGradient id="sc-wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ddd5c8" />
          <stop offset="1" stopColor="#b9ae9d" />
        </linearGradient>
        <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6e0f6" />
          <stop offset="0.6" stopColor="#efeaf5" />
          <stop offset="1" stopColor="#f4efe6" />
        </linearGradient>
        <radialGradient id="sc-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#cfc4f3" stopOpacity="0.85" />
          <stop offset="1" stopColor="#cfc4f3" stopOpacity="0" />
        </radialGradient>
        <filter id="sc-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="m" />
          <feComponentTransfer in="m" result="a">
            <feFuncA type="table" tableValues="0 0.22" />
          </feComponentTransfer>
          <feComposite in="a" in2="SourceGraphic" operator="in" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="multiply" />
        </filter>
        <filter id="sc-soft" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id="sc-open">
          <path d={opening} />
        </clipPath>
      </defs>

      {/* light */}
      <circle cx="235" cy="235" r="190" fill="url(#sc-sun)" className={a("animate-fade")} />

      {/* drafting hairlines */}
      <g stroke="#b9b1a3" strokeWidth="0.75" opacity="0.7">
        <line x1="0" y1="633" x2="660" y2="633" />
        <line x1="118" y1="150" x2="118" y2="600" strokeDasharray="2 5" />
        <line x1="112" y1="160" x2="124" y2="160" />
        <line x1="112" y1="600" x2="124" y2="600" />
      </g>
      {label && (
        <text x="104" y="380" fill="#8f877a" fontSize="9.5" letterSpacing="2.6" fontFamily="var(--font-geist-mono), monospace" transform="rotate(-90 104 380)" textAnchor="middle">
          BUILD SOMETHING REAL
        </text>
      )}

      <g filter="url(#sc-grain)" className={a("animate-rise")}>
        {/* curved wall behind */}
        <path d="M470 612C486 440 536 292 626 176L652 196C574 306 536 446 532 612Z" fill="url(#sc-wall)" />
        <path d="M532 612C536 446 574 306 652 196L660 206C590 318 556 452 552 612Z" fill="#9f9381" />

        {/* plinth */}
        <path d="M90 600H560L616 570H146Z" fill="#e4ddd0" />
        <path d="M90 600H560V632H90Z" fill="#cbc1b1" />
        <path d="M560 600L616 570V602L560 632Z" fill="#b2a693" />

        {/* sky seen through the opening */}
        <g clipPath="url(#sc-open)">
          <rect x="200" y="280" width="260" height="330" fill="url(#sc-sky)" />
          <path d="M200 548L258 520L300 536L352 506L410 532L460 518V610H200Z" fill="#cfc7dc" opacity="0.75" />
          <path d="M200 566L262 548L318 560L380 540L460 556V610H200Z" fill="#bdb4cc" opacity="0.7" />
        </g>

        {/* extrusion: stacked copies read as solid stone depth */}
        {steps.map((k) => (
          <path key={k} d={front} transform={`translate(${k * 5.6} ${-k * 3})`} fill="url(#sc-side)" fillRule="evenodd" />
        ))}

        {/* front face */}
        <path d={front} fill="url(#sc-front)" fillRule="evenodd" />
        <path d="M240 600V360A70 70 0 0 1 380 360" fill="none" stroke="#a79b89" strokeWidth="1" opacity="0.5" />
      </g>

      {/* figure */}
      <g className={a("animate-fade [animation-delay:900ms]")} fill="#2a2622">
        <ellipse cx="331" cy="582" rx="9" ry="1.6" opacity="0.25" />
        <circle cx="331" cy="551.5" r="3.6" />
        <path d="M327 556.5h8l1.3 12.5h-2.1l-.6 12h-2.1l-.5-9.5h-.9l-.5 9.5h-2.1l-.6-12h-2.1z" />
      </g>

      {/* ground shadow */}
      <ellipse cx="300" cy="604" rx="230" ry="8" fill="#3a3027" opacity="0.16" filter="url(#sc-soft)" />
    </svg>
  );
}
