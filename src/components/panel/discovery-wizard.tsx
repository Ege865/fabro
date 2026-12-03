"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/field";
import type { DiscoveryProfile } from "@/lib/types";

const budgets = ["₺0 – 5.000", "₺5.000 – 25.000", "₺25.000 – 100.000", "₺100.000 ve üzeri"];
const interests = ["Moda ve tasarım", "Yemek ve gıda", "Teknoloji", "Eğitim", "Sağlık ve spor", "Seyahat", "Ev ve yaşam", "Oyun", "Finans", "Sanat ve el işi", "Hayvanlar", "Sürdürülebilirlik"];
const skills = ["Yazı ve içerik", "Grafik tasarım", "Fotoğraf ve video", "Sosyal medya", "Satış ve ikna", "Yazılım", "Veri ve analiz", "Öğretmek", "Organizasyon", "El becerisi", "Yabancı dil", "Müşteri ilişkileri"];
const experiences = [
  { v: "Hiç iş kurmadım", d: "Sıfırdan başlıyorum." },
  { v: "Bir yan proje denedim", d: "Az da olsa satış ya da müşteri deneyimim var." },
  { v: "Daha önce kendi işim oldu", d: "Kuruluş ve işletme süreçlerini biliyorum." },
  { v: "Kurumsal/yönetim deneyimim var", d: "Ekip, bütçe veya proje yönettim." },
];
const goals = [
  { v: "Ek gelir", d: "Mevcut işimin yanında düzenli bir gelir." },
  { v: "Tam zamanlı gelir", d: "Bu iş, ana gelirim olsun." },
  { v: "Büyüyen bir şirket", d: "Ekip kuran, ölçeklenen bir yapı." },
  { v: "Önce denemek ve öğrenmek", d: "Küçük başlayıp ne işe yaradığını görmek." },
];
const risks: { v: DiscoveryProfile["risk"]; t: string; d: string }[] = [
  { v: "dusuk", t: "Temkinli", d: "Birikimimi riske atmadan, küçük adımlarla." },
  { v: "orta", t: "Dengeli", d: "Makul bir yatırım yapabilirim, ama ölçülü." },
  { v: "yuksek", t: "Cesur", d: "Büyük fırsat için daha fazla risk alabilirim." },
];
const models = ["Dijital ajans", "E-ticaret", "İçerik üreticiliği", "Freelance hizmet", "Dijital ürün", "Online danışmanlık", "Yazılım / SaaS", "Fark etmez"];

const empty: DiscoveryProfile = {
  budget: "",
  interests: [],
  interestsNote: "",
  skills: [],
  skillsNote: "",
  experience: "",
  dailyHours: 2,
  goal: "",
  risk: "orta",
  preferredModels: [],
  city: "",
};

const statusLines = [
  "Profilin okunuyor",
  "Bütçene uymayan modeller eleniyor",
  "Yeteneklerin ve ilgi alanların eşleştiriliyor",
  "Maliyet ve gider kalemleri hesaplanıyor",
  "Riskler ve ilk adımlar yazılıyor",
  "Fikirler karşılaştırmaya hazırlanıyor",
];

export function DiscoveryWizard({ initial }: { initial: DiscoveryProfile | null }) {
  const router = useRouter();
  const [p, setP] = useState<DiscoveryProfile>(initial ?? empty);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [line, setLine] = useState(0);

  const set = <K extends keyof DiscoveryProfile>(k: K, v: DiscoveryProfile[K]) => setP((s) => ({ ...s, [k]: v }));
  const toggle = (k: "interests" | "skills" | "preferredModels", v: string) =>
    setP((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));

  const steps = useMemo(
    () => [
      { q: "Başlangıç için ayırabileceğin bütçe ne kadar?", hint: "Kaybetsen bile hayatını zorlamayacak tutarı düşün.", ok: !!p.budget },
      { q: "Hangi alanlar ilgini çekiyor?", hint: "Birden fazla seçebilirsin. Listede yoksa aşağıya yaz.", ok: p.interests.length > 0 || p.interestsNote.trim().length > 2 },
      { q: "Neyi iyi yaparsın?", hint: "Profesyonel olması gerekmez; insanların sana danıştığı şeyler de sayılır.", ok: p.skills.length > 0 || p.skillsNote.trim().length > 2 },
      { q: "İş deneyimin nasıl?", hint: "Dürüst cevap, daha doğru öneri demek.", ok: !!p.experience },
      { q: "Günde kaç saat ayırabilirsin?", hint: "Ortalama bir hafta içi gününü düşün.", ok: p.dailyHours > 0 },
      { q: "Bu işten ne bekliyorsun?", hint: "Hedefin, önereceğimiz modelin ölçeğini belirler.", ok: !!p.goal },
      { q: "Risk konusunda nasılsın?", hint: "Doğru ya da yanlış cevap yok.", ok: !!p.risk },
      { q: "Aklında bir iş modeli var mı?", hint: "İstersen birkaçını seç; emin değilsen “Fark etmez”.", ok: p.preferredModels.length > 0 },
    ],
    [p],
  );
  const current = steps[step];
  const last = step === steps.length - 1;

  const go = (delta: number) => {
    setDir(delta);
    setStep((s) => Math.max(0, Math.min(steps.length - 1, s + delta)));
  };

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/discovery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: p }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Bir şeyler ters gitti.");
      router.replace("/panel/kesif");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bir şeyler ters gitti.");
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!submitting) return;
    const t = setInterval(() => setLine((l) => (l + 1) % statusLines.length), 2600);
    return () => clearInterval(t);
  }, [submitting]);

  if (submitting) {
    return (
      <div className="flex min-h-[60vh] flex-col items-start justify-center" role="status" aria-live="polite">
        <Spinner className="size-6 text-lav" />
        <p className="display mt-8 text-[clamp(2rem,4vw,3rem)]">Sana özel fikirler hazırlanıyor.</p>
        <p key={line} className="mt-4 text-[1rem] text-mute animate-rise">{statusLines[line]}…</p>
        <p className="mt-10 max-w-[44ch] text-[0.85rem] text-faint">Bu genellikle bir dakikadan kısa sürer. Sayfadan ayrılma.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[760px]">
      {/* progress */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-[0.75rem] tabular-nums text-mute">
          {step + 1} / {steps.length}
        </span>
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-label="Soru ilerlemesi">
          <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${((step + 1) / steps.length) * 100}%`, transitionTimingFunction: "var(--ease-soft)" }} />
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!current.ok) return;
          if (last) submit();
          else go(1);
        }}
      >
        <div key={step} role="group" aria-labelledby={`q-${step}`} className={dir > 0 ? "animate-rise" : "animate-fade"}>
          <h1 id={`q-${step}`} className="display mt-12 text-[clamp(2rem,4.4vw,3.2rem)]">{current.q}</h1>
          <p className="mt-3 text-[0.95rem] text-mute">{current.hint}</p>

          <div className="mt-9">
            {step === 0 && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {budgets.map((b) => (
                  <Choice key={b} name="budget" checked={p.budget === b} onChange={() => set("budget", b)} title={b} />
                ))}
              </div>
            )}

            {step === 1 && (
              <>
                <div className="flex flex-wrap gap-2">
                  {interests.map((x) => (
                    <button key={x} type="button" className="chip" aria-pressed={p.interests.includes(x)} onClick={() => toggle("interests", x)}>
                      {x}
                    </button>
                  ))}
                </div>
                <label className="mt-6 block text-[0.85rem] text-ink-2" htmlFor="interestsNote">Başka bir şey</label>
                <input id="interestsNote" className="field mt-1.5" maxLength={400} value={p.interestsNote} onChange={(e) => set("interestsNote", e.target.value)} placeholder="Örn. kahve, vintage mobilya, yapay zekâ araçları" />
              </>
            )}

            {step === 2 && (
              <>
                <div className="flex flex-wrap gap-2">
                  {skills.map((x) => (
                    <button key={x} type="button" className="chip" aria-pressed={p.skills.includes(x)} onClick={() => toggle("skills", x)}>
                      {x}
                    </button>
                  ))}
                </div>
                <label className="mt-6 block text-[0.85rem] text-ink-2" htmlFor="skillsNote">Kendi cümlelerinle</label>
                <input id="skillsNote" className="field mt-1.5" maxLength={400} value={p.skillsNote} onChange={(e) => set("skillsNote", e.target.value)} placeholder="Örn. 6 yıl muhasebecilik, Excel'de iyiyim, İngilizcem akıcı" />
              </>
            )}

            {step === 3 && (
              <div className="grid gap-2.5">
                {experiences.map((x) => (
                  <Choice key={x.v} name="experience" checked={p.experience === x.v} onChange={() => set("experience", x.v)} title={x.v} body={x.d} />
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="surface p-6 sm:p-8">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-[3.6rem] leading-none tabular-nums">{p.dailyHours}</span>
                  <span className="text-[0.95rem] text-mute">
                    saat / gün · {p.dailyHours <= 2 ? "yan iş temposu" : p.dailyHours <= 5 ? "yarı zamanlı" : "tam zamanlı"}
                  </span>
                </div>
                <label htmlFor="hours" className="sr-only">Günlük saat</label>
                <input
                  id="hours"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={p.dailyHours}
                  onChange={(e) => set("dailyHours", Number(e.target.value))}
                  className="mt-6 w-full accent-[var(--color-ink)]"
                />
                <div className="mt-2 flex justify-between font-mono text-[0.7rem] text-faint">
                  <span>1</span>
                  <span>5</span>
                  <span>10+</span>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {goals.map((x) => (
                  <Choice key={x.v} name="goal" checked={p.goal === x.v} onChange={() => set("goal", x.v)} title={x.v} body={x.d} />
                ))}
              </div>
            )}

            {step === 6 && (
              <div className="grid gap-2.5 sm:grid-cols-3">
                {risks.map((x) => (
                  <Choice key={x.v} name="risk" checked={p.risk === x.v} onChange={() => set("risk", x.v)} title={x.t} body={x.d} />
                ))}
              </div>
            )}

            {step === 7 && (
              <>
                <div className="flex flex-wrap gap-2">
                  {models.map((x) => (
                    <button key={x} type="button" className="chip" aria-pressed={p.preferredModels.includes(x)} onClick={() => toggle("preferredModels", x)}>
                      {x}
                    </button>
                  ))}
                </div>
                <label className="mt-6 block text-[0.85rem] text-ink-2" htmlFor="city">Hangi şehirdesin? <span className="text-faint">(isteğe bağlı)</span></label>
                <input id="city" className="field mt-1.5 max-w-xs" maxLength={60} value={p.city} onChange={(e) => set("city", e.target.value)} placeholder="Örn. İzmir" />
              </>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-8 rounded-lg border border-err/25 bg-err-soft px-4 py-3 text-[0.875rem] text-err">
            {error}
          </p>
        )}

        <div className="mt-12 flex items-center justify-between border-t border-line pt-6">
          <button type="button" onClick={() => go(-1)} className={`btn btn-ghost ${step === 0 ? "invisible" : ""}`}>
            <ArrowLeft size={16} /> Geri
          </button>
          <button type="submit" disabled={!current.ok} className="btn btn-ink">
            {last ? "Fikirlerimi hazırla" : "Devam"} <ArrowRight className="arrow" size={16} />
          </button>
        </div>
        {last && <p className="mt-3 text-right text-[0.78rem] text-faint">5 AI kredisi kullanılır. Başarısız olursa iade edilir.</p>}
      </form>
    </div>
  );
}

function Choice({ name, checked, onChange, title, body }: { name: string; checked: boolean; onChange: () => void; title: string; body?: string }) {
  return (
    <label
      className={`group relative flex cursor-pointer items-start justify-between gap-4 rounded-[12px] border p-4 transition-all duration-300 sm:p-5 ${
        checked ? "border-ink bg-paper shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line bg-paper/60 hover:border-stone-deep hover:bg-paper"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span>
        <span className="block text-[1rem] font-medium">{title}</span>
        {body && <span className="mt-1 block text-[0.85rem] leading-snug text-mute">{body}</span>}
      </span>
      <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${checked ? "border-ink bg-ink text-paper" : "border-stone-deep"}`}>
        {checked && <Check size={12} />}
      </span>
    </label>
  );
}
