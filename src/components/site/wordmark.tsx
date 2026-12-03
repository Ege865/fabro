import Link from "next/link";

/**
 * FABRO wordmark. Set in the display serif, uppercase, with optical tracking.
 * No symbol: the name carries the brand.
 */
export function Wordmark({ className = "", href = "/", tone = "ink" }: { className?: string; href?: string | null; tone?: "ink" | "paper" }) {
  const mark = (
    <span
      className={`font-display font-semibold uppercase leading-none tracking-[0.14em] ${tone === "paper" ? "text-paper" : "text-ink"} ${className}`}
      style={{ fontVariationSettings: '"opsz" 36' }}
    >
      Fabro
    </span>
  );
  if (!href) return mark;
  return (
    <Link href={href} aria-label="FABRO ana sayfa" className="inline-flex items-center">
      {mark}
    </Link>
  );
}
