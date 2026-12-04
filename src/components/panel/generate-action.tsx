"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/field";
import { ArrowRight, Close } from "@/components/ui/icons";

const statusByModule: Record<string, string[]> = {
  pazar: ["Güncel kaynaklar taranıyor", "Rakipler karşılaştırılıyor", "Personalar yazılıyor", "SWOT hazırlanıyor"],
  plan: ["Önceki belgelerin okunuyor", "Gelir modeli kuruluyor", "Maliyetler hesaplanıyor", "İlk 90 gün planlanıyor"],
  marka: ["İsim seçenekleri üretiliyor", "Ses tonu tanımlanıyor", "Renk paleti oluşturuluyor", "Logo konseptleri yazılıyor"],
  web: ["Site haritası çıkarılıyor", "Ana sayfa metni yazılıyor", "SEO başlıkları hazırlanıyor"],
  pazarlama: ["Kanallar seçiliyor", "İçerik takvimi planlanıyor", "Kampanya kurgulanıyor"],
  satis: ["İdeal müşteriler tanımlanıyor", "Ulaşma mesajları yazılıyor", "Teklif şablonu hazırlanıyor"],
};

/** Plum CTA in a module header. Opens a small sheet for an optional note, then generates. */
export function GenerateAction({ module, label, cost, hasDocument, disabledReason }: { module: string; label: string; cost: number; hasDocument: boolean; disabledReason?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [brief, setBrief] = useState("");
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const lines = statusByModule[module] ?? ["Hazırlanıyor"];
  const step = Math.min(lines.length - 1, Math.floor(elapsed / 9));

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  async function run() {
    setRunning(true);
    setError(null);
    setElapsed(0);
    try {
      const res = await fetch(`/api/generate/${module}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brief }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Oluşturulamadı.");
      setOpen(false);
      setBrief("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Oluşturulamadı.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(true)} className="btn btn-plum h-11 px-5 text-[0.875rem]" disabled={running}>
        {label} <ArrowRight className="arrow" size={15} />
      </button>
      {disabledReason && <p className="mt-2 text-[0.75rem] text-warn">{disabledReason}</p>}

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-ink/25 p-3 backdrop-blur-[2px] sm:place-items-center" role="dialog" aria-modal="true" aria-label={label} onClick={() => !running && setOpen(false)}>
          <div className="w-full max-w-[30rem] rounded-[20px] border border-white bg-paper p-6 shadow-2xl animate-rise" onClick={(e) => e.stopPropagation()}>
            {running ? (
              <div role="status" aria-live="polite">
                <div className="flex items-center gap-3">
                  <Spinner className="text-lav" />
                  <p key={step} className="text-[0.95rem] animate-fade">{lines[step]}…</p>
                  <span className="ml-auto font-mono text-[0.72rem] text-mute">{elapsed} sn</span>
                </div>
                <div className="mt-5 space-y-2.5" aria-hidden>
                  <div className="skeleton h-3 w-2/3" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-5/6" />
                </div>
                <p className="mt-5 text-[0.78rem] text-mute">Kapsamlı belgeler bir iki dakika sürebilir.</p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between">
                  <p className="font-display text-[1.4rem]">{label}</p>
                  <button type="button" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-full text-mute hover:bg-ivory" aria-label="Kapat">
                    <Close size={16} />
                  </button>
                </div>
                <label htmlFor={`brief-${module}`} className="mt-4 block text-[0.85rem] text-ink-2">
                  Bilmemi istediğin bir şey var mı? <span className="text-faint">(isteğe bağlı)</span>
                </label>
                <textarea
                  id={`brief-${module}`}
                  rows={3}
                  maxLength={2000}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder={hasDocument ? "Neyi değiştirelim? Örn. “Fiyatları daha erişilebilir tut.”" : "Örn. “Sadece İstanbul'da hizmet vereceğim.”"}
                  className="field mt-2 text-[0.9rem]"
                />
                {error && <p role="alert" className="mt-3 rounded-lg bg-err-soft px-3 py-2 text-[0.82rem] text-err">{error}</p>}
                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="text-[0.75rem] text-mute">
                    {cost} AI kredisi{hasDocument ? " · önceki sürüm saklanır" : ""}
                  </p>
                  <button type="button" onClick={run} disabled={!!disabledReason} className="btn btn-plum btn-sm">
                    Başlat <ArrowRight className="arrow" size={14} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
