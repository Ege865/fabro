import type { Metadata } from "next";
import { getWorkspace } from "@/server/auth";
import { aiStatus } from "@/server/ai";
import { getProgress } from "@/server/progress";
import { listMemories, listMessages } from "@/server/data";
import { AiNotice, EmptyState } from "@/components/panel/bits";
import { PartnerChat } from "@/components/panel/partner-chat";

export const metadata: Metadata = { title: "İş ortağı" };

export default async function PartnerPage({ searchParams }: PageProps<"/panel/ortak">) {
  const { user, business } = await getWorkspace();
  const sp = await searchParams;
  if (!business) {
    return (
      <div>
        <p className="eyebrow">İş ortağı</p>
        <h1 className="display mb-10 mt-3 text-[clamp(2.3rem,4.6vw,3.5rem)]">İş ortağın</h1>
        <EmptyState title="Önce fikrini seç." body="İş ortağın, seçtiğin işin hafızasıyla çalışır. Fikrini seçtiğinde onunla konuşmaya başlayabilirsin." href="/panel/kesif" cta="Fikir keşfine git" />
      </div>
    );
  }

  const progress = getProgress(user, business);
  const history = listMessages(business.id, 60);
  const memories = listMemories(business.id, 8);
  const status = aiStatus();
  const disabledReason = !status.configured ? "Yapay zekâ bağlantısı yapılandırılmadı." : user.credits < 1 ? "AI kredin bitti." : undefined;

  const suggestions = [
    `${progress.next.title} adımında nereden başlamalıyım?`,
    "Bu hafta için bana 3 öncelikli görev oluştur.",
    "İlk müşterimi bulmak için dürüst bir ulaşma mesajı yaz ve belge olarak kaydet.",
    "Fiyatlandırmamı gözden geçirelim: neye göre karar vermeliyim?",
  ];

  return (
    <div className="grid gap-10 xl:grid-cols-[1fr_17rem]">
      <div>
        <AiNotice />
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="eyebrow">İş ortağı</p>
            <h1 className="display mt-2 text-[2rem]">{business.name}</h1>
          </div>
          <p className="hidden text-[0.8rem] text-mute sm:block">Aşama {progress.stage}/6 · {user.credits} kredi</p>
        </div>
        <PartnerChat
          initial={history.map((m) => ({ id: m.id, role: m.role, content: m.content, actions: m.actions }))}
          businessName={business.name}
          suggestions={suggestions}
          autoAsk={typeof sp.q === "string" ? sp.q.slice(0, 2000) : undefined}
          disabledReason={disabledReason}
        />
      </div>

      <aside className="hidden xl:block" aria-label="İş ortağının hafızası">
        <div className="sticky top-12 space-y-6">
          <div>
            <p className="eyebrow">Hatırladıkları</p>
            {memories.length ? (
              <ul className="mt-3 space-y-3">
                {memories.map((m) => (
                  <li key={m.id} className="border-l border-line pl-3 text-[0.8rem] leading-snug text-ink-2">
                    <span className="mb-0.5 block font-mono text-[0.62rem] uppercase tracking-[0.1em] text-faint">{m.category}</span>
                    {m.fact}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[0.8rem] text-mute">Kararlarını konuştukça burada birikecek.</p>
            )}
          </div>
          <div className="rounded-[12px] border border-line-soft bg-paper p-4 text-[0.78rem] leading-relaxed text-mute">
            İş ortağın ayrıca profilini, seçtiğin fikri, tüm belgelerini, görevlerini, hedeflerini ve gelir-gider özetini bilir.
          </div>
        </div>
      </aside>
    </div>
  );
}
