"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { addGoal, addTx, removeGoal, removeTx, setGoalDone, setGoalProgress, type TxState } from "@/app/panel/actions";
import { Check, Trash } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/field";
import type { Goal, Transaction } from "@/lib/types";

const tl = (n: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 }).format(n);

const incomeCats = ["Satış", "Hizmet", "Abonelik", "Danışmanlık", "Diğer gelir"];
const expenseCats = ["Malzeme / stok", "Reklam", "Yazılım ve abonelik", "Kargo", "Komisyon", "Kira", "Vergi ve harç", "Ekipman", "Diğer gider"];

export function TransactionForm() {
  const [kind, setKind] = useState<"income" | "expense">("income");
  const [state, action, pending] = useActionState<TxState, FormData>(addTx, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <input type="hidden" name="kind" value={kind} />
      <div role="radiogroup" aria-label="Kayıt türü" className="grid grid-cols-2 rounded-full border border-line bg-ivory p-1 text-[0.85rem]">
        {(["income", "expense"] as const).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={`h-9 rounded-full font-medium transition-colors duration-300 ${kind === k ? "bg-ink text-paper" : "text-ink-2"}`}>
            {k === "income" ? "Gelir" : "Gider"}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <label className="block">
          <span className="sr-only">Tutar</span>
          <input name="amount" inputMode="decimal" required placeholder="Tutar (₺)" className="field font-mono tabular-nums" />
        </label>
        <label className="block">
          <span className="sr-only">Tarih</span>
          <input name="date" type="date" defaultValue={today} required className="field w-[9.5rem] font-mono text-[0.85rem]" />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Kategori</span>
        <select name="category" required className="field" key={kind}>
          {(kind === "income" ? incomeCats : expenseCats).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {kind === "income" && (
        <label className="block">
          <span className="sr-only">Müşteri</span>
          <input name="customer" maxLength={120} placeholder="Müşteri adı (isteğe bağlı, müşteri sayısı için)" className="field" />
        </label>
      )}
      <label className="block">
        <span className="sr-only">Not</span>
        <input name="note" maxLength={200} placeholder="Not (isteğe bağlı)" className="field" />
      </label>
      <button type="submit" disabled={pending} className="btn btn-ink w-full">
        {pending && <Spinner />} {kind === "income" ? "Geliri kaydet" : "Gideri kaydet"}
      </button>
      {state.error && <p role="alert" className="text-[0.8rem] text-err">{state.error}</p>}
    </form>
  );
}

export function TransactionList({ items }: { items: Transaction[] }) {
  const [, start] = useTransition();
  if (!items.length) return <p className="py-6 text-[0.9rem] text-mute">Henüz kayıt yok. İlk gelirini veya giderini soldan ekleyebilirsin.</p>;
  return (
    <ul className="divide-y divide-line-soft">
      {items.map((t) => (
        <li key={t.id} className="group flex items-center gap-3 py-3 text-[0.875rem]">
          <span className={`size-1.5 shrink-0 rounded-full ${t.kind === "income" ? "bg-ok" : "bg-warn"}`} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-ink">{t.category}</span>
            <span className="block truncate text-[0.75rem] text-faint">
              {new Date(t.date + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" })}
              {t.customer ? ` · ${t.customer}` : ""}
              {t.note ? ` · ${t.note}` : ""}
            </span>
          </span>
          <span className={`font-mono tabular-nums ${t.kind === "income" ? "text-ok" : "text-ink"}`}>
            {t.kind === "income" ? "+" : "−"}
            {tl(t.amount)}
          </span>
          <button type="button" onClick={() => start(() => removeTx(t.id))} className="text-faint opacity-0 transition-opacity hover:text-err group-hover:opacity-100 focus-visible:opacity-100" aria-label="Kaydı sil">
            <Trash size={15} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Price = (unit cost + time cost + share of fixed costs) / (1 − commission) × (1 + margin) × (1 + KDV) */
export function PricingCalculator() {
  const [v, setV] = useState({ cost: 120, hours: 1.5, rate: 250, fixed: 6000, volume: 40, commission: 10, margin: 30, vat: 20 });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((s) => ({ ...s, [k]: Number(e.target.value.replace(",", ".")) || 0 }));
  const r = useMemo(() => {
    const fixedShare = v.volume > 0 ? v.fixed / v.volume : 0;
    const base = v.cost + v.hours * v.rate + fixedShare;
    const beforeVat = (base / Math.max(0.01, 1 - v.commission / 100)) * (1 + v.margin / 100);
    const withVat = beforeVat * (1 + v.vat / 100);
    const profit = beforeVat * (1 - v.commission / 100) - base;
    return { base, beforeVat, withVat, profit, fixedShare };
  }, [v]);

  const field = (k: keyof typeof v, label: string, suffix: string) => (
    <label className="block">
      <span className="text-[0.75rem] text-mute">{label}</span>
      <span className="relative mt-1 block">
        <input inputMode="decimal" value={v[k]} onChange={set(k)} className="field !h-10 pr-10 font-mono text-[0.85rem] tabular-nums" />
        <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-[0.75rem] text-faint">{suffix}</span>
      </span>
    </label>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="grid grid-cols-2 gap-3">
        {field("cost", "Birim malzeme maliyeti", "₺")}
        {field("hours", "Birim başına emek", "saat")}
        {field("rate", "Saatlik emek değerin", "₺")}
        {field("fixed", "Aylık sabit giderler", "₺")}
        {field("volume", "Aylık beklenen satış", "adet")}
        {field("commission", "Platform / ödeme komisyonu", "%")}
        {field("margin", "Hedef kâr marjı", "%")}
        {field("vat", "KDV oranı", "%")}
      </div>
      <div className="flex flex-col justify-between rounded-[12px] bg-ink p-6 text-paper">
        <div>
          <p className="eyebrow !text-paper/50">Önerilen satış fiyatı (KDV dahil)</p>
          <p className="mt-2 font-display text-[2.8rem] leading-none tabular-nums">{tl(r.withVat)}</p>
          <dl className="mt-6 space-y-2 text-[0.85rem]">
            <div className="flex justify-between"><dt className="text-paper/55">Birim toplam maliyet</dt><dd className="font-mono tabular-nums">{tl(r.base)}</dd></div>
            <div className="flex justify-between"><dt className="text-paper/55">Sabit gider payı</dt><dd className="font-mono tabular-nums">{tl(r.fixedShare)}</dd></div>
            <div className="flex justify-between"><dt className="text-paper/55">KDV hariç fiyat</dt><dd className="font-mono tabular-nums">{tl(r.beforeVat)}</dd></div>
            <div className="flex justify-between border-t border-paper/15 pt-2"><dt className="text-paper/55">Birim başına kâr</dt><dd className="font-mono tabular-nums text-lav-soft">{tl(r.profit)}</dd></div>
          </dl>
        </div>
        <p className="mt-6 text-[0.72rem] leading-relaxed text-paper/45">Bu bir hesaplama aracıdır; vergi ve komisyon oranlarını kendi durumuna göre güncelle.</p>
      </div>
    </div>
  );
}

export function Goals({ goals }: { goals: Goal[] }) {
  const [, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <div>
      {goals.length === 0 ? (
        <p className="pb-5 text-[0.9rem] text-mute">Henüz hedef yok. Önümüzdeki 90 gün için ölçülebilir bir hedef koy.</p>
      ) : (
        <ul className="mb-5 divide-y divide-line-soft">
          {goals.map((g) => {
            const pct = g.target ? Math.min(1, (g.current ?? 0) / g.target) : 0;
            const done = g.status === "done";
            return (
              <li key={g.id} className="group py-4">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`${g.title} tamamlandı`}
                    onClick={() => start(() => setGoalDone(g.id, !done))}
                    className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors ${done ? "border-ink bg-ink text-paper" : "border-stone-deep hover:border-ink"}`}
                  >
                    {done && <Check size={11} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[0.92rem] ${done ? "text-faint line-through" : "text-ink"}`}>{g.title}</p>
                    {g.deadline && <p className="mt-0.5 font-mono text-[0.7rem] text-faint">Son: {new Date(g.deadline + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</p>}
                  </div>
                  {g.target != null && (
                    <form
                      action={(fd) => start(() => setGoalProgress(g.id, Number(String(fd.get("current")).replace(",", "."))))}
                      className="flex items-center gap-1.5"
                    >
                      <label className="sr-only" htmlFor={`g-${g.id}`}>Güncel değer</label>
                      <input id={`g-${g.id}`} name="current" defaultValue={g.current ?? 0} inputMode="decimal" className="h-8 w-16 rounded-md border border-line bg-paper px-2 text-right font-mono text-[0.8rem] tabular-nums focus:border-ink focus:outline-none" />
                      <span className="font-mono text-[0.75rem] text-mute">
                        / {g.target} {g.unit}
                      </span>
                    </form>
                  )}
                  <button type="button" onClick={() => start(() => removeGoal(g.id))} className="text-faint opacity-0 transition-opacity hover:text-err group-hover:opacity-100 focus-visible:opacity-100" aria-label="Hedefi sil">
                    <Trash size={15} />
                  </button>
                </div>
                {g.target != null && (
                  <div className="ml-[30px] mt-3 h-1 rounded-full bg-line-soft">
                    <div className="h-full rounded-full bg-lav transition-[width] duration-700" style={{ width: `${pct * 100}%` }} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <form
        ref={formRef}
        action={async (fd) => {
          await addGoal(fd);
          formRef.current?.reset();
        }}
        className="grid grid-cols-2 gap-2 border-t border-line-soft pt-4"
      >
        <input name="title" required maxLength={200} placeholder="Hedef, örn. İlk 10 müşteri" className="field col-span-2 !h-10 text-[0.875rem]" aria-label="Hedef" />
        <input name="target" inputMode="decimal" placeholder="Hedef" className="field !h-10 font-mono text-[0.85rem]" aria-label="Hedef değer" />
        <input name="unit" maxLength={30} placeholder="Birim" className="field !h-10 text-[0.85rem]" aria-label="Birim" />
        <input name="deadline" type="date" className="field !h-10 font-mono text-[0.8rem]" aria-label="Son tarih" />
        <button type="submit" className="btn btn-ink btn-sm !h-10">Ekle</button>
      </form>
    </div>
  );
}
