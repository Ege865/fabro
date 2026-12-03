"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/field";
import { Refresh, Spark } from "@/components/ui/icons";

const statusByModule: Record<string, string[]> = {
  pazar: ["Güncel kaynaklar taranıyor", "Rakipler karşılaştırılıyor", "Personalar yazılıyor", "SWOT ve konumlandırma hazırlanıyor", "Fiyat aralıkları çıkarılıyor"],
  plan: ["Önceki belgelerin okunuyor", "Gelir modeli kuruluyor", "Gider kalemleri hesaplanıyor", "İlk 90 gün planlanıyor", "Riskler değerlendiriliyor"],
  marka: ["İsim seçenekleri üretiliyor", "Ses tonu tanımlanıyor", "Renk paleti oluşturuluyor", "Logo konseptleri tarif ediliyor"],
  web: ["Site haritası çıkarılıyor", "Ana sayfa metni yazılıyor", "SEO başlıkları hazırlanıyor", "Sosyal medya profilleri yazılıyor"],
  pazarlama: ["Kanallar seçiliyor", "İçerik takvimi planlanıyor", "Kampanya kurgulanıyor", "E-postalar yazılıyor"],
  satis: ["İdeal müşteriler tanımlanıyor", "Ulaşma mesajları yazılıyor", "Teklif şablonu hazırlanıyor", "İtiraz yanıtları yazılıyor"],
};

export function GenerateBar({ module, cost, hasDocument, disabledReason }: { module: string; cost: number; hasDocument: boolean; disabledReason?: string }) {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const lines = statusByModule[module] ?? ["Hazırlanıyor"];
  const step = Math.min(lines.length - 1, Math.floor(elapsed / 9));

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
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
      setBrief("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Oluşturulamadı.");
    } finally {
      setRunning(false);
    }
  }

  if (running) {
    return (
      <div className="rounded-[14px] border border-lav-soft bg-lav-mist p-6" role="status" aria-live="polite">
        <div className="flex items-center gap-3">
          <Spinner className="text-lav" />
          <p key={step} className="text-[0.95rem] text-ink animate-fade">{lines[step]}…</p>
          <span className="ml-auto font-mono text-[0.72rem] tabular-nums text-mute">{elapsed} sn</span>
        </div>
        <div className="mt-5 space-y-2.5" aria-hidden>
          <div className="skeleton h-3 w-2/3" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-5/6" />
        </div>
        <p className="mt-5 text-[0.78rem] text-mute">Kapsamlı belgeler bir iki dakika sürebilir. Sayfada kalman yeterli.</p>
      </div>
    );
  }

  return (
    <div className="rounded-[14px] border border-line-soft bg-paper p-5 sm:p-6">
      <label htmlFor="brief" className="flex items-center gap-2 text-[0.9rem] font-medium">
        <Spark size={16} className="text-lav" /> {hasDocument ? "Yeniden oluştur" : "Oluştur"}
        <span className="font-normal text-mute">· isteğe bağlı not</span>
      </label>
      <textarea
        id="brief"
        rows={2}
        maxLength={2000}
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        placeholder={hasDocument ? "Neyi değiştirelim? Örn. “Fiyatları daha erişilebilir tut, Instagram'a ağırlık ver.”" : "Bilmemi istediğin bir şey var mı? Örn. “Sadece İstanbul'da hizmet vereceğim.”"}
        className="field mt-3 text-[0.9rem]"
        disabled={!!disabledReason}
      />
      <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.78rem] text-mute">
          {disabledReason ?? `${cost} AI kredisi · İşletme hafızan ve önceki belgelerin kullanılır.${hasDocument ? " Önceki sürüm saklanır." : ""}`}
        </p>
        <button type="button" onClick={run} disabled={!!disabledReason} className="btn btn-ink btn-sm">
          {hasDocument ? <Refresh size={15} /> : <Spark size={15} />}
          {hasDocument ? "Yeniden oluştur" : "Oluştur"}
        </button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-err/25 bg-err-soft px-4 py-3 text-[0.85rem] text-err">{error}</p>}
    </div>
  );
}
