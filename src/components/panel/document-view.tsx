"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BlockView } from "./blocks";
import { Copy, Download, Pencil, Print, Check } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/field";
import { blocksToMarkdown } from "@/lib/blocks";
import type { Block } from "@/lib/types";

interface Props {
  id: string;
  title: string;
  version: number;
  updatedLabel: string;
  blocks: Block[];
}

/** Read view with export tools; edit mode turns every text block into a field. */
export function DocumentView({ id, title, version, updatedLabel, blocks }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Block[]>(blocks);
  const [draftTitle, setDraftTitle] = useState(title);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const startEdit = () => {
    setDraft(structuredClone(blocks));
    setDraftTitle(title);
    setEditing(true);
  };

  const patch = (i: number, b: Block) => setDraft((d) => d.map((x, j) => (j === i ? b : x)));

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/documents/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: draftTitle, blocks: draft }) });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Kaydedilemedi.");
      return;
    }
    setEditing(false);
    router.refresh();
  }

  async function copy() {
    await navigator.clipboard.writeText(blocksToMarkdown(title, blocks));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article className="rounded-[16px] border border-line-soft bg-paper/50 print:border-0">
      <div className="no-print sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 rounded-t-[16px] border-b border-line-soft bg-paper/90 px-5 py-3 backdrop-blur-md lg:top-0">
        <p className="font-mono text-[0.72rem] text-mute">
          v{version} · {updatedLabel}
        </p>
        {editing ? (
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-sm text-mute hover:text-ink" onClick={() => setEditing(false)} disabled={saving}>
              Vazgeç
            </button>
            <button type="button" className="btn btn-ink btn-sm" onClick={save} disabled={saving}>
              {saving && <Spinner />} Kaydet
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <ToolButton onClick={startEdit} label="Düzenle"><Pencil size={16} /></ToolButton>
            <ToolButton onClick={copy} label={copied ? "Kopyalandı" : "Markdown olarak kopyala"}>{copied ? <Check size={16} /> : <Copy size={16} />}</ToolButton>
            <a href={`/api/documents/${id}?format=md`} className="grid size-9 place-items-center rounded-full text-mute transition-colors hover:bg-ivory hover:text-ink" aria-label="Markdown indir" title="Markdown indir">
              <Download size={16} />
            </a>
            <ToolButton onClick={() => window.print()} label="Yazdır / PDF"><Print size={16} /></ToolButton>
          </div>
        )}
      </div>

      <div className="px-5 py-8 sm:px-10 sm:py-12">
        {editing ? (
          <div className="space-y-6">
            <label className="block">
              <span className="eyebrow">Başlık</span>
              <input className="field mt-2 font-display text-[1.4rem]" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} maxLength={200} />
            </label>
            {draft.map((b, i) => (
              <BlockEditor key={i} b={b} onChange={(nb) => patch(i, nb)} />
            ))}
            {error && <p role="alert" className="text-[0.875rem] text-err">{error}</p>}
          </div>
        ) : (
          <>
            <h1 className="display mb-8 text-[clamp(2rem,4vw,2.9rem)]">{title}</h1>
            <BlockView blocks={blocks} />
          </>
        )}
      </div>
    </article>
  );
}

function ToolButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-9 place-items-center rounded-full text-mute transition-colors hover:bg-ivory hover:text-ink">
      {children}
    </button>
  );
}

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const autoRows = (s: string) => Math.min(18, Math.max(2, Math.ceil(s.length / 90) + s.split("\n").length));

function BlockEditor({ b, onChange }: { b: Block; onChange: (b: Block) => void }) {
  const box = "rounded-[12px] border border-line-soft bg-paper p-4";
  switch (b.kind) {
    case "heading":
      return <input className="field font-display text-[1.25rem]" value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} aria-label="Bölüm başlığı" />;
    case "paragraph":
      return (
        <label className="block">
          {b.label && <span className="text-[0.78rem] font-medium uppercase tracking-[0.06em] text-mute">{b.label}</span>}
          <textarea className="field mt-1.5" rows={autoRows(b.text)} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} />
        </label>
      );
    case "markdown":
    case "note":
      return <textarea className="field" rows={autoRows(b.text)} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} aria-label="Metin" />;
    case "list":
      return (
        <label className="block">
          <span className="text-[0.78rem] text-mute">{b.title ?? "Liste"} · her satır bir madde</span>
          <textarea className="field mt-1.5" rows={Math.max(3, b.items.length + 1)} defaultValue={b.items.join("\n")} onChange={(e) => onChange({ ...b, items: lines(e.target.value) })} />
        </label>
      );
    case "facts":
      return (
        <div className={box}>
          {b.title && <p className="mb-3 text-[0.78rem] text-mute">{b.title}</p>}
          <div className="space-y-2">
            {b.items.map((f, j) => (
              <div key={j} className="grid gap-2 sm:grid-cols-[12rem_1fr]">
                <input className="field !h-10 text-[0.85rem]" value={f.label} onChange={(e) => onChange({ ...b, items: b.items.map((x, k) => (k === j ? { ...x, label: e.target.value } : x)) })} aria-label="Etiket" />
                <input className="field !h-10 text-[0.85rem]" value={f.value} onChange={(e) => onChange({ ...b, items: b.items.map((x, k) => (k === j ? { ...x, value: e.target.value } : x)) })} aria-label="Değer" />
              </div>
            ))}
          </div>
        </div>
      );
    case "table":
      return (
        <div className={`${box} scroll-thin overflow-x-auto`}>
          {b.title && <p className="mb-3 text-[0.78rem] text-mute">{b.title}</p>}
          <table className="w-full min-w-[560px] text-[0.8rem]">
            <thead>
              <tr>{b.columns.map((c) => <th key={c} className="px-1 pb-2 text-left font-medium text-mute">{c}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j}>
                  {r.map((c, k) => (
                    <td key={k} className="p-1 align-top">
                      <textarea
                        className="field !min-h-0 !px-2 !py-1.5 text-[0.8rem]"
                        rows={Math.min(5, Math.max(1, Math.ceil(c.length / 40)))}
                        value={c}
                        onChange={(e) => onChange({ ...b, rows: b.rows.map((row, x) => (x === j ? row.map((cell, y) => (y === k ? e.target.value : cell)) : row)) })}
                        aria-label={`${b.columns[k]} ${j + 1}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "cards":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          {b.items.map((c, j) => (
            <div key={j} className={box}>
              <input className="field !h-10 font-medium" value={c.title} onChange={(e) => onChange({ ...b, items: b.items.map((x, k) => (k === j ? { ...x, title: e.target.value } : x)) })} aria-label="Kart başlığı" />
              <textarea className="field mt-2 text-[0.85rem]" rows={autoRows(c.body)} value={c.body} onChange={(e) => onChange({ ...b, items: b.items.map((x, k) => (k === j ? { ...x, body: e.target.value } : x)) })} aria-label="Kart metni" />
            </div>
          ))}
        </div>
      );
    case "swot":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {(["strengths", "weaknesses", "opportunities", "threats"] as const).map((k) => (
            <label key={k} className="block">
              <span className="text-[0.78rem] text-mute">{{ strengths: "Güçlü yönler", weaknesses: "Zayıf yönler", opportunities: "Fırsatlar", threats: "Tehditler" }[k]}</span>
              <textarea className="field mt-1 text-[0.85rem]" rows={5} defaultValue={b[k].join("\n")} onChange={(e) => onChange({ ...b, [k]: lines(e.target.value) })} />
            </label>
          ))}
        </div>
      );
    case "palette":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          {b.colors.map((c, j) => (
            <div key={j} className="flex items-center gap-2">
              <input type="color" value={/^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#cccccc"} onChange={(e) => onChange({ ...b, colors: b.colors.map((x, k) => (k === j ? { ...x, hex: e.target.value } : x)) })} className="size-10 cursor-pointer rounded border border-line" aria-label={`${c.name} rengi`} />
              <input className="field !h-10 text-[0.85rem]" value={c.name} onChange={(e) => onChange({ ...b, colors: b.colors.map((x, k) => (k === j ? { ...x, name: e.target.value } : x)) })} aria-label="Renk adı" />
            </div>
          ))}
        </div>
      );
    case "sources":
      return <p className="text-[0.8rem] text-faint">Kaynak listesi düzenlenemez.</p>;
  }
}
