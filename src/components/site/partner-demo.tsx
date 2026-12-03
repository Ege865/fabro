import { Check } from "@/components/ui/icons";

/** An illustrative exchange showing memory + real actions. Labelled as an example. */
export function PartnerDemo() {
  return (
    <div className="relative">
      <div className="space-y-5">
        <div data-reveal style={{ ["--d" as string]: 0 }} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-paper/10 px-5 py-3.5 text-[0.95rem] leading-relaxed text-paper">
          Bu hafta ilk üç müşterimi bulmam lazım. Nereden başlayayım?
        </div>

        <div data-reveal style={{ ["--d" as string]: 2 }} className="max-w-[92%]">
          <p className="eyebrow !text-paper/40">FABRO · iş ortağın</p>
          <p className="mt-2 text-[0.95rem] leading-relaxed text-paper/85">
            Hedef kitlemiz İzmir&apos;deki butik kafelerdi ve <span className="text-paper underline decoration-lav decoration-2 underline-offset-4">“Atölye” paketini ₺2.400</span> olarak
            belirlemiştik. Soğuk mesaj yerine önce ilişki kuralım: üç kafeyi ziyaret, kısa bir portfolyo ve deneme teklifi. Mesaj şablonunu da hazırladım.
          </p>
        </div>

        <div data-reveal style={{ ["--d" as string]: 4 }} className="flex flex-wrap gap-2">
          {["3 görev eklendi", "Belge kaydedildi: Kafe ziyaret mesajı", "Hedef: Bu ay 3 müşteri"].map((a) => (
            <span key={a} className="inline-flex items-center gap-1.5 rounded-full border border-paper/15 bg-paper/5 px-3 py-1.5 text-[0.78rem] text-paper/80">
              <Check size={13} className="text-lav-soft" /> {a}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-8 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-paper/30">Örnek konuşma</p>
    </div>
  );
}
