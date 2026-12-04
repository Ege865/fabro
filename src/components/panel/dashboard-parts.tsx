import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

const monthShort = (key: string) => new Date(`${key}-15`).toLocaleDateString("tr-TR", { month: "short" });
const tlShort = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}K` : `${Math.round(n)}`);

/** Monthly income line chart. Real data only; an honest empty state otherwise. */
export function PerformanceChart({ series }: { series: { month: string; income: number }[] }) {
  const has = series.some((s) => s.income > 0);
  const max = Math.max(1, ...series.map((s) => s.income));
  const top = has ? Math.ceil((max * 1.15) / 1000) * 1000 || max : 150000;
  const W = 420;
  const H = 170;
  const x = (i: number) => 40 + (i * (W - 60)) / Math.max(series.length - 1, 1);
  const y = (v: number) => 12 + (1 - v / top) * (H - 30);
  const pts = series.map((s, i) => [x(i), y(s.income)] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const last = pts[pts.length - 1];
  const lastVal = series[series.length - 1]?.income ?? 0;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label="Son 6 ayın gelir grafiği">
        <defs>
          <linearGradient id="perf-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6c4fa0" stopOpacity="0.16" />
            <stop offset="1" stopColor="#6c4fa0" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1 / 3, 2 / 3, 1].map((f) => (
          <g key={f}>
            <line x1="40" x2={W - 20} y1={y(top * f)} y2={y(top * f)} stroke="#ebe1e4" />
            <text x="32" y={y(top * f) + 3} textAnchor="end" fontSize="9" fill="#8f8589">
              {tlShort(top * f)}
            </text>
          </g>
        ))}
        {series.map((s, i) => (
          <g key={s.month}>
            <line x1={x(i)} x2={x(i)} y1="12" y2={H - 18} stroke="#f1e9ec" />
            <text x={x(i)} y={H + 2} textAnchor="middle" fontSize="9" fill="#8f8589">
              {monthShort(s.month)}
            </text>
          </g>
        ))}
        {has && (
          <>
            <path d={`${line} L${last[0]} ${H - 18} L${pts[0][0]} ${H - 18}Z`} fill="url(#perf-area)" />
            <path d={line} fill="none" stroke="#4a2c72" strokeWidth="2" strokeLinejoin="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r="3.6" fill="#4a2c72" stroke="#fff" strokeWidth="1.5" />
            ))}
            <g transform={`translate(${Math.min(last[0], W - 60)} ${Math.max(last[1] - 26, 2)})`}>
              <rect x="-34" y="-2" width="68" height="18" rx="5" fill="#141213" />
              <text x="0" y="11" textAnchor="middle" fontSize="9.5" fill="#fff">
                ₺{lastVal.toLocaleString("tr-TR")}
              </text>
            </g>
          </>
        )}
      </svg>
      {!has && (
        <div className="absolute inset-0 grid place-items-center">
          <p className="rounded-full bg-white/80 px-4 py-2 text-center text-[0.8rem] text-mute shadow-sm">
            İlk gelirini kaydettiğinde grafiğin burada oluşur.{" "}
            <Link href="/panel/yonetim" className="font-medium text-lav-deep underline underline-offset-2">
              Kayıt ekle
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}

export function StepCard({ n, title, text, href, illustration }: { n: number; title: string; text: string; href: string; illustration: React.ReactNode }) {
  return (
    <div className="relative min-h-[8.5rem] overflow-hidden rounded-[16px] border border-white/80 bg-white/50 p-4">
      <div className="flex gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[1.05rem] font-semibold shadow-sm">{n}</span>
        <div className="max-w-[60%]">
          <p className="text-[0.92rem] font-semibold leading-snug">{title}</p>
          <p className="mt-1 text-[0.78rem] leading-snug text-mute">{text}</p>
        </div>
      </div>
      <Link href={href} className="btn btn-ink btn-sm relative z-10 mt-4 !h-8 !px-3.5 !text-[0.75rem]">
        Başla <ArrowRight className="arrow" size={13} />
      </Link>
      {illustration}
    </div>
  );
}
