import { basisLabel, type Block } from "@/lib/types";
import { Markdown } from "./markdown";

/** Renders a document's blocks. Each block kind has its own composition. */
export function BlockView({ blocks }: { blocks: Block[] }) {
  return (
    <div className="doc">
      {blocks.map((b, i) => (
        <BlockItem key={i} b={b} first={i === 0} />
      ))}
    </div>
  );
}

const Title = ({ children }: { children: React.ReactNode }) => <p className="eyebrow mb-3 mt-7">{children}</p>;

function BlockItem({ b, first }: { b: Block; first: boolean }) {
  switch (b.kind) {
    case "heading":
      return (
        <h2 className={`display text-[1.75rem] sm:text-[2rem] ${first ? "" : "mt-14 border-t border-line pt-8"} break-after-avoid`}>{b.text}</h2>
      );
    case "paragraph":
      return (
        <div className="mt-5">
          {b.label && <p className="mb-1.5 text-[0.8rem] font-medium uppercase tracking-[0.06em] text-mute">{b.label}</p>}
          <p className="max-w-[68ch] whitespace-pre-line text-[0.98rem] leading-[1.7] text-ink-2">{b.text}</p>
        </div>
      );
    case "markdown":
      return (
        <div className="mt-5 max-w-[68ch]">
          <Markdown text={b.text} />
        </div>
      );
    case "list":
      return (
        <div>
          {b.title && <Title>{b.title}</Title>}
          {(() => {
            const L = b.ordered ? "ol" : "ul";
            return (
              <L className={`${b.title ? "" : "mt-5"} max-w-[68ch] space-y-2 text-[0.95rem] leading-relaxed text-ink-2`}>
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-[0.1rem] w-5 shrink-0 font-mono text-[0.72rem] text-faint">{b.ordered ? String(j + 1).padStart(2, "0") : "—"}</span>
                    <span>{it}</span>
                  </li>
                ))}
              </L>
            );
          })()}
        </div>
      );
    case "facts":
      return (
        <div>
          {b.title && <Title>{b.title}</Title>}
          <dl className={`${b.title ? "" : "mt-6"} divide-y divide-line-soft rounded-[10px] border border-line-soft bg-paper`}>
            {b.items.map((f, j) => (
              <div key={j} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(10rem,14rem)_1fr] sm:gap-4">
                <dt className="text-[0.85rem] text-mute">{f.label}</dt>
                <dd className="flex flex-wrap items-start justify-between gap-2 text-[0.92rem] text-ink">
                  <span className="max-w-[60ch]">{f.value}</span>
                  {f.basis && <span className={`basis basis-${f.basis}`}>{basisLabel[f.basis]}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "table":
      return (
        <div>
          {b.title && <Title>{b.title}</Title>}
          <div className={`${b.title ? "" : "mt-6"} scroll-thin overflow-x-auto rounded-[10px] border border-line-soft`}>
            <table className="w-full min-w-[560px] border-collapse text-left text-[0.875rem]">
              <thead className="bg-ivory">
                <tr>
                  {b.columns.map((c) => (
                    <th key={c} className="border-b border-line-soft px-4 py-2.5 font-medium text-ink-2">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-paper">
                {b.rows.map((r, j) => (
                  <tr key={j} className="border-b border-line-soft last:border-b-0 align-top">
                    {r.map((c, k) => (
                      <td key={k} className={`px-4 py-3 leading-relaxed ${k === 0 ? "font-medium text-ink" : "text-ink-2"}`}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case "swot": {
      const q: [string, string[], string][] = [
        ["Güçlü yönler", b.strengths, "bg-ok-soft/60"],
        ["Zayıf yönler", b.weaknesses, "bg-warn-soft/60"],
        ["Fırsatlar", b.opportunities, "bg-lav-mist"],
        ["Tehditler", b.threats, "bg-err-soft/50"],
      ];
      return (
        <div className="mt-6 grid gap-px overflow-hidden rounded-[12px] border border-line-soft bg-line-soft sm:grid-cols-2">
          {q.map(([t, items, bg]) => (
            <div key={t} className={`${bg} p-5`}>
              <p className="text-[0.85rem] font-semibold">{t}</p>
              <ul className="mt-3 space-y-1.5 text-[0.875rem] leading-relaxed text-ink-2">
                {items.map((x, j) => (
                  <li key={j}>— {x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    }
    case "palette":
      return (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {b.colors.map((c) => (
            <figure key={c.hex + c.name} className="overflow-hidden rounded-[10px] border border-line-soft bg-paper">
              <div className="h-24" style={{ background: /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#ccc" }} />
              <figcaption className="p-3">
                <p className="text-[0.85rem] font-medium">{c.name}</p>
                <p className="font-mono text-[0.72rem] uppercase text-mute">{c.hex}</p>
                <p className="mt-1 text-[0.75rem] leading-snug text-mute">{c.usage}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case "cards":
      return (
        <div>
          {b.title && <Title>{b.title}</Title>}
          <div className={`${b.title ? "" : "mt-6"} grid gap-3 md:grid-cols-2`}>
            {b.items.map((c, j) => (
              <article key={j} className="rounded-[12px] border border-line-soft bg-paper p-5 break-inside-avoid">
                <h3 className="text-[1rem] font-semibold leading-snug">{c.title}</h3>
                {c.subtitle && <p className="mt-0.5 text-[0.8rem] text-mute">{c.subtitle}</p>}
                {c.body && <p className="mt-3 whitespace-pre-line text-[0.9rem] leading-relaxed text-ink-2">{c.body}</p>}
                {c.meta && c.meta.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-line-soft pt-3 text-[0.82rem] leading-relaxed text-mute">
                    {c.meta.map((m, k) => (
                      <li key={k}>— {m}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      );
    case "note":
      return (
        <p
          className={`mt-6 max-w-[72ch] rounded-[10px] border-l-2 px-4 py-3 text-[0.875rem] leading-relaxed ${
            b.tone === "assumption" ? "border-warn bg-warn-soft/60 text-warn" : b.tone === "warning" ? "border-err bg-err-soft/60 text-err" : "border-lav bg-lav-mist text-lav-deep"
          }`}
        >
          {b.text}
        </p>
      );
    case "sources":
      return (
        <div className="mt-14 border-t border-line pt-8">
          <p className="eyebrow">Kaynaklar</p>
          <ol className="mt-4 space-y-2 text-[0.85rem]">
            {b.items.map((s, j) => (
              <li key={s.url} className="flex gap-3">
                <span className="w-5 shrink-0 font-mono text-[0.72rem] text-faint">{j + 1}</span>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all text-ink-2 underline-offset-2 hover:text-ink hover:underline">
                  {s.title || s.url}
                </a>
              </li>
            ))}
          </ol>
        </div>
      );
  }
}
