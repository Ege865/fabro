import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import cta from "@/assets/cta.webp";
import { Card, Pill } from "./kit";
import { Tabs } from "./tabs";
import { LogoPicker } from "./logo-picker";
import { ArrowRight, Check, Download, FileText } from "@/components/ui/icons";
import { basisLabel, type Basis, type Task } from "@/lib/types";
import type { BrandKit, BusinessPlan, MarketingPlan, MarketResearch, SalesKit, WebsiteKit } from "@/server/ai/schemas";

const lvl = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" } as const;

const Tag = ({ basis }: { basis: Basis }) => <span className={`basis basis-${basis}`}>{basisLabel[basis]}</span>;

function Bullets({ items, tone = "lav" }: { items: string[]; tone?: "lav" | "ink" }) {
  return (
    <ul className="space-y-2.5 text-[0.86rem] text-ink-2">
      {items.map((x, i) => (
        <li key={i} className="flex gap-3">
          <span className={`mt-[0.45rem] size-1.5 shrink-0 rounded-full ${tone === "lav" ? "bg-lav" : "bg-ink"}`} />
          {x}
        </li>
      ))}
    </ul>
  );
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[16px] border border-white/90 bg-white/65 p-5 ${className}`}>{children}</div>;
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-[0.85rem] font-semibold">{children}</p>;
}

function Table({ columns, rows }: { columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="scroll-thin overflow-x-auto rounded-[14px] border border-white/90 bg-white/65">
      <table className="w-full min-w-[620px] text-left text-[0.84rem]">
        <thead>
          <tr className="border-b border-line-soft text-mute">
            {columns.map((c) => (
              <th key={c} className="px-4 py-3 font-medium">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line-soft align-top last:border-b-0">
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-3 leading-relaxed ${j === 0 ? "font-medium text-ink" : "text-ink-2"}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DocFooter({ docId }: { docId: string }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
      <Link href={`/panel/belgeler/${docId}`} className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-lav-deep hover:underline">
        Belgenin tamamını gör ve düzenle <ArrowRight size={14} />
      </Link>
      <a href={`/api/documents/${docId}?format=md`} className="btn btn-glass btn-sm">
        <Download size={15} /> Raporu İndir
      </a>
    </div>
  );
}

/* ───────────── 2. Pazar araştırması ───────────── */

export function MarketView({ d, docId }: { d: MarketResearch; docId: string }) {
  const points = [20, 26, 24, 34, 31, 42, 40, 52, 58, 70];
  const path = points.map((p, i) => `${i ? "L" : "M"}${i * 30} ${80 - p}`).join(" ");
  return (
    <Card className="p-5 sm:p-6">
      <Tabs
        tabs={[
          {
            label: "Genel Bakış",
            content: (
              <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                <Panel>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[0.85rem] font-semibold">Pazar Büyüklüğü</p>
                    <Tag basis={d.marketSize.basis} />
                  </div>
                  <p className="mt-3 font-display text-[1.25rem] leading-snug">{d.marketSize.statement}</p>
                  <svg viewBox="0 0 270 80" className="mt-4 h-20 w-full" preserveAspectRatio="none" aria-hidden>
                    <path d={`${path} V80 H0Z`} fill="#6c4fa0" opacity="0.12" />
                    <path d={path} fill="none" stroke="#4a2c72" strokeWidth="2" />
                  </svg>
                  <p className="mt-2 text-[0.72rem] text-faint">Eğri yalnızca yönü gösterir; değer yukarıdaki ifadeye dayanır.</p>
                </Panel>
                <Panel>
                  <Label>Öne Çıkan İçgörüler</Label>
                  <ul className="space-y-3 text-[0.84rem] text-ink-2">
                    {d.trends.slice(0, 4).map((t, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="mt-[0.4rem] size-2 shrink-0 rounded-full bg-lav" />
                        <span className="flex-1">{t.trend}</span>
                        <Tag basis={t.basis} />
                      </li>
                    ))}
                  </ul>
                </Panel>
                <Panel className="lg:col-span-2">
                  <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
                    <div className="grid size-28 place-items-center rounded-full border-[7px] border-lav-deep/85 text-center">
                      <span className="px-2 text-[0.72rem] leading-tight text-ink-2">Birincil
                        <br />
                        kitle</span>
                    </div>
                    <div>
                      <Label>Hedef Kitle</Label>
                      <p className="text-[0.88rem] text-ink-2">{d.audience.primary}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {d.audience.segments.map((s) => (
                          <span key={s} className="rounded-full border border-white bg-ivory px-3 py-1 text-[0.75rem]">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Panel>
              </div>
            ),
          },
          {
            label: "Rakip Analizi",
            content: (
              <Table
                columns={["Rakip", "Tür", "Konum", "Fiyat", "Güçlü", "Zayıf", "Dayanak"]}
                rows={d.competitors.map((c) => [c.name, c.kind === "dogrudan" ? "Doğrudan" : "Dolaylı", c.positioning, c.priceRange, c.strengths, c.weaknesses, <Tag key="b" basis={c.basis} />])}
              />
            ),
          },
          {
            label: "Hedef Kitle",
            content: (
              <div className="grid gap-4 md:grid-cols-3">
                {d.personas.map((p) => (
                  <Panel key={p.name}>
                    <p className="font-display text-[1.15rem]">{p.name}</p>
                    <p className="text-[0.75rem] text-mute">{p.age} · {p.occupation}</p>
                    <p className="mt-3 text-[0.85rem] italic text-ink-2">“{p.quote}”</p>
                    <dl className="mt-4 space-y-2 text-[0.8rem]">
                      <div><dt className="text-mute">Hedefler</dt><dd>{p.goals}</dd></div>
                      <div><dt className="text-mute">Sorunlar</dt><dd>{p.pains}</dd></div>
                      <div><dt className="text-mute">Kanallar</dt><dd>{p.channels}</dd></div>
                    </dl>
                  </Panel>
                ))}
              </div>
            ),
          },
          {
            label: "SWOT",
            content: (
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  ["Güçlü yönler", d.swot.strengths, "bg-ok-soft/60"],
                  ["Zayıf yönler", d.swot.weaknesses, "bg-warn-soft/60"],
                  ["Fırsatlar", d.swot.opportunities, "bg-lav-mist"],
                  ["Tehditler", d.swot.threats, "bg-err-soft/50"],
                ] as const).map(([t, items, bg]) => (
                  <div key={t} className={`rounded-[16px] p-5 ${bg}`}>
                    <Label>{t}</Label>
                    <Bullets items={[...items]} tone="ink" />
                  </div>
                ))}
              </div>
            ),
          },
        ]}
      />
      <DocFooter docId={docId} />
    </Card>
  );
}

/* ───────────── 3. İş planı ───────────── */

export function PlanView({ d, docId, tasks }: { d: BusinessPlan; docId: string; tasks: Task[] }) {
  const firstOpen = tasks.findIndex((t) => t.status === "open");
  const steps = tasks.slice(0, 5);
  return (
    <Card className="p-5 sm:p-6">
      <Tabs
        tabs={[
          {
            label: "Özet",
            content: (
              <div className="space-y-4">
                <Panel>
                  <Label>Yönetici Özeti</Label>
                  <p className="text-[0.88rem] leading-relaxed text-ink-2">{d.executiveSummary}</p>
                  <div className="mt-4 flex justify-end">
                    <Link href={`/panel/belgeler/${docId}`} className="btn btn-glass btn-sm">
                      Tüm Planı Gör <ArrowRight size={14} />
                    </Link>
                  </div>
                </Panel>
                <Panel>
                  <Label>Başlangıç Adımları</Label>
                  {steps.length ? (
                    <ul className="space-y-3">
                      {steps.map((t) => {
                        const done = t.status === "done";
                        const now = !done && tasks.indexOf(t) === firstOpen;
                        return (
                          <li key={t.id} className="flex items-center gap-3 text-[0.86rem]">
                            <span className={`grid size-[18px] shrink-0 place-items-center rounded-full ${done ? "bg-lav-deep text-white" : "border border-lav-deep/60"}`}>
                              {done && <Check size={11} />}
                            </span>
                            <span className="flex-1">{t.title}</span>
                            <Pill tone={done ? "ok" : now ? "warn" : "mute"}>{done ? "Tamamlandı" : now ? "Devam Ediyor" : "Bekliyor"}</Pill>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-[0.85rem] text-mute">Görev listen boş.</p>
                  )}
                </Panel>
              </div>
            ),
          },
          {
            label: "Strateji",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                <Panel><Label>Değer önerisi</Label><p className="text-[0.86rem] leading-relaxed text-ink-2">{d.valueProposition}</p></Panel>
                <Panel><Label>İş modeli</Label><p className="text-[0.86rem] leading-relaxed text-ink-2">{d.businessModel}</p></Panel>
                <Panel><Label>Pazarlama stratejisi</Label><p className="text-[0.86rem] leading-relaxed text-ink-2">{d.marketingStrategy}</p></Panel>
                <Panel><Label>Satış stratejisi</Label><p className="text-[0.86rem] leading-relaxed text-ink-2">{d.salesStrategy}</p></Panel>
                <Panel className="md:col-span-2"><Label>Riskler</Label>
                  <Table columns={["Risk", "Olasılık", "Önlem"]} rows={d.risks.map((r) => [r.risk, lvl[r.likelihood], r.mitigation])} />
                </Panel>
              </div>
            ),
          },
          {
            label: "Finansal Plan",
            content: (
              <div className="space-y-4">
                <Table columns={["Gelir akışı", "Fiyat", "Not"]} rows={d.revenueStreams.map((r) => [r.name, r.pricing, r.note])} />
                <div className="grid gap-4 md:grid-cols-2">
                  {([["Başlangıç maliyetleri", d.startupCosts], ["Aylık giderler", d.monthlyCosts]] as const).map(([t, rows]) => (
                    <Panel key={t}>
                      <Label>{t}</Label>
                      <ul className="divide-y divide-line-soft text-[0.84rem]">
                        {rows.map((c) => (
                          <li key={c.item} className="flex items-center justify-between gap-3 py-2">
                            <span className="text-ink-2">{c.item}</span>
                            <span className="flex items-center gap-2"><span className="tabular-nums">{c.amount}</span><Tag basis={c.basis} /></span>
                          </li>
                        ))}
                      </ul>
                    </Panel>
                  ))}
                </div>
                <Panel><div className="flex items-start justify-between gap-3"><Label>Başabaş noktası</Label><Tag basis={d.breakEven.basis} /></div><p className="text-[0.86rem] text-ink-2">{d.breakEven.statement}</p></Panel>
              </div>
            ),
          },
          {
            label: "Yol Haritası",
            content: (
              <div className="space-y-4">
                <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {d.launchPhases.map((p, i) => (
                    <Panel key={p.phase}>
                      <p className="font-mono text-[0.7rem] text-faint">0{i + 1} · {p.timeframe}</p>
                      <p className="mt-1 font-semibold">{p.phase}</p>
                      <div className="mt-3"><Bullets items={p.goals} /></div>
                    </Panel>
                  ))}
                </ol>
                <Table columns={["Ufuk", "Hedef", "Ölçüt"]} rows={d.growthGoals.map((g) => [g.horizon, g.goal, g.metric])} />
              </div>
            ),
          },
        ]}
      />
      <DocFooter docId={docId} />
    </Card>
  );
}

/* ───────────── 4. Marka ───────────── */

export function BrandView({ d, docId }: { d: BrandKit; docId: string }) {
  return (
    <Card className="p-5 sm:p-6">
      <Tabs
        tabs={[
          {
            label: "Logo Önerileri",
            content: <LogoPicker name={d.recommendedName} concepts={d.logoConcepts} palette={d.palette.map((p) => p.hex)} />,
          },
          {
            label: "Renk Paleti",
            content: (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {d.palette.map((c) => (
                  <figure key={c.hex + c.name} className="overflow-hidden rounded-[14px] border border-white bg-white/70">
                    <div className="h-24" style={{ background: /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#ccc" }} />
                    <figcaption className="p-3">
                      <p className="text-[0.85rem] font-medium">{c.name}</p>
                      <p className="font-mono text-[0.72rem] uppercase text-mute">{c.hex}</p>
                      <p className="mt-1 text-[0.72rem] leading-snug text-mute">{c.usage}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ),
          },
          {
            label: "Sloganlar",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                <Panel><Label>Slogan seçenekleri</Label><Bullets items={d.taglines} /></Panel>
                <Panel>
                  <Label>İsim önerileri</Label>
                  <ul className="divide-y divide-line-soft text-[0.84rem]">
                    {d.nameIdeas.map((n) => (
                      <li key={n.name} className="py-2.5">
                        <span className="font-medium">{n.name}</span>
                        {n.name === d.recommendedName && <span className="ml-2"><Pill>Önerilen</Pill></span>}
                        <p className="text-[0.78rem] text-mute">{n.rationale}</p>
                      </li>
                    ))}
                  </ul>
                </Panel>
              </div>
            ),
          },
          {
            label: "Marka Rehberi",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                <Panel className="md:col-span-2"><Label>Marka hikâyesi</Label><p className="text-[0.88rem] leading-relaxed text-ink-2">{d.story}</p></Panel>
                <Panel><Label>Ses tonu</Label><p className="text-[0.86rem] text-ink-2">{d.personality.voice}</p><div className="mt-3 flex flex-wrap gap-2">{d.personality.traits.map((t) => <Pill key={t}>{t}</Pill>)}</div></Panel>
                <Panel><Label>Tipografi</Label><p className="text-[0.86rem]">Başlık: <span className="font-medium">{d.typography.heading}</span></p><p className="text-[0.86rem]">Metin: <span className="font-medium">{d.typography.body}</span></p><p className="mt-2 text-[0.8rem] text-mute">{d.typography.rationale}</p></Panel>
                <Panel><Label>Böyle konuşuruz</Label><Bullets items={d.personality.doSay} /></Panel>
                <Panel><Label>Böyle konuşmayız</Label><Bullets items={d.personality.dontSay} tone="ink" /></Panel>
                <Panel className="md:col-span-2"><Label>Kullanmadan önce kontrol et</Label><Bullets items={d.checks} /></Panel>
              </div>
            ),
          },
        ]}
      />
      <DocFooter docId={docId} />
    </Card>
  );
}

/* ───────────── 5. Web ───────────── */

export function WebView({ d, docId, brand }: { d: WebsiteKit; docId: string; brand: string }) {
  const ready = [
    { title: "Ana Sayfa Metni", text: `${d.hero.headline} — ${d.hero.subheadline}` },
    { title: "Hakkımızda Yazısı", text: d.about },
    ...d.landingSections.slice(0, 3).map((s) => ({ title: s.title, text: s.body })),
    ...d.offerings.slice(0, 3).map((o) => ({ title: o.name, text: o.description })),
  ];
  return (
    <Card className="p-5 sm:p-6">
      <Tabs
        tabs={[
          {
            label: "Web Sitesi İçeriği",
            content: (
              <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
                <div className="relative overflow-hidden rounded-[16px] bg-[#141213] p-6 text-paper">
                  <Image src={cta} alt="" fill sizes="40vw" className="object-cover opacity-45" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#141213] via-[#141213]/70 to-transparent" />
                  <div className="relative max-w-[22rem]">
                    <p className="font-display text-[0.85rem] uppercase tracking-[0.08em] text-paper/70">{brand}</p>
                    <p className="mt-6 font-display text-[1.6rem] leading-tight">{d.hero.headline}</p>
                    <p className="mt-2 text-[0.8rem] text-paper/70">{d.hero.subheadline}</p>
                    <span className="mt-5 inline-flex rounded-full bg-paper px-3.5 py-1.5 text-[0.72rem] text-ink">{d.hero.cta}</span>
                  </div>
                </div>
                <div>
                  <Label>Hazır İçerikler</Label>
                  <ul className="overflow-hidden rounded-[14px] border border-white/90 bg-white/65">
                    {ready.map((r) => (
                      <li key={r.title} className="border-b border-line-soft last:border-b-0">
                        <details className="group">
                          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-[0.85rem]">
                            <span className="grid size-5 place-items-center rounded-full border border-lav/50"><span className="size-1.5 rounded-full bg-lav" /></span>
                            <span className="flex-1">{r.title}</span>
                            <FileText size={15} className="text-mute" />
                          </summary>
                          <p className="px-4 pb-4 pl-12 text-[0.82rem] leading-relaxed text-ink-2">{r.text}</p>
                        </details>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ),
          },
          {
            label: "Blog Yazıları",
            content: <Table columns={["Başlık", "Açı", "Anahtar kelime"]} rows={d.blogIdeas.map((b) => [b.title, b.angle, b.keyword])} />,
          },
          {
            label: "SEO Önerileri",
            content: <Table columns={["Sayfa", "Başlık", "Meta açıklama", "Anahtar kelimeler"]} rows={d.seo.map((s) => [s.page, s.title, s.metaDescription, s.keywords.join(", ")])} />,
          },
        ]}
      />
      <DocFooter docId={docId} />
    </Card>
  );
}

/* ───────────── 6. Pazarlama ───────────── */

export function MarketingView({ d, docId }: { d: MarketingPlan; docId: string }) {
  const dots = ["bg-lav", "bg-[#e0a44a]", "bg-[#d45a3a]", "bg-ok"];
  return (
    <Card className="p-5 sm:p-6">
      <Tabs
        tabs={[
          {
            label: "İçerik Takvimi",
            content: (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-display text-[1.25rem]">İçerik Takvimi</p>
                  <span className="text-[0.78rem] text-lav-deep">İlk iki hafta</span>
                </div>
                <ul className="overflow-hidden rounded-[14px] border border-white/90 bg-white/65">
                  {d.calendar.map((c, i) => (
                    <li key={i} className="grid grid-cols-[7.5rem_1fr] items-start gap-4 border-b border-line-soft px-4 py-3.5 last:border-b-0 sm:grid-cols-[9rem_1fr]">
                      <span>
                        <span className="block text-[0.85rem] font-semibold">{c.day}</span>
                        <span className="text-[0.72rem] text-mute">{c.channel} · {c.format}</span>
                      </span>
                      <span className="flex gap-3">
                        <span className={`mt-1.5 size-2 shrink-0 rounded-full ${dots[i % dots.length]}`} />
                        <span>
                          <span className="block text-[0.86rem]">{c.topic}</span>
                          <span className="mt-0.5 block text-[0.78rem] leading-relaxed text-mute">{c.caption}</span>
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          },
          {
            label: "Reklam Önerileri",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                {d.adIdeas.map((a) => (
                  <Panel key={a.concept}>
                    <Pill>{a.platform}</Pill>
                    <p className="mt-3 font-semibold">{a.concept}</p>
                    <p className="mt-2 text-[0.85rem] text-ink-2">{a.copy}</p>
                    <p className="mt-3 text-[0.75rem] text-mute">Kitle: {a.audience}</p>
                  </Panel>
                ))}
                <Panel className="md:col-span-2"><Label>Kanallar</Label>
                  <Table columns={["Kanal", "Neden", "Efor", "Bütçe"]} rows={d.channels.map((c) => [c.channel, c.why, lvl[c.effort], c.budget])} />
                </Panel>
              </div>
            ),
          },
          {
            label: "Kampanyalar",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                <Panel className="md:col-span-2">
                  <p className="font-display text-[1.25rem]">{d.campaign.name}</p>
                  <p className="mt-1 text-[0.82rem] text-mute">{d.campaign.goal} · {d.campaign.duration}</p>
                  <div className="mt-4 grid gap-5 md:grid-cols-2">
                    <div><Label>Adımlar</Label><Bullets items={d.campaign.steps} /></div>
                    <div><Label>Ölçütler</Label><Bullets items={d.campaign.kpis} tone="ink" /></div>
                  </div>
                </Panel>
                {d.emails.map((e) => (
                  <Panel key={e.subject}>
                    <p className="text-[0.72rem] text-mute">{e.purpose}</p>
                    <p className="mt-1 font-semibold">{e.subject}</p>
                    <p className="mt-2 whitespace-pre-line text-[0.84rem] leading-relaxed text-ink-2">{e.body}</p>
                  </Panel>
                ))}
                <Panel className="md:col-span-2"><Label>Uyum notları</Label><Bullets items={d.compliance} /></Panel>
              </div>
            ),
          },
        ]}
      />
      <DocFooter docId={docId} />
    </Card>
  );
}

/* ───────────── 7. Satış ───────────── */

export function SalesView({ d, docId }: { d: SalesKit; docId: string }) {
  const stages = ["Keşfet", "İletişim", "Teklif", "Satış"];
  return (
    <Card className="p-5 sm:p-6">
      <Tabs
        tabs={[
          {
            label: "Müşteri Profilleri",
            content: (
              <div className="space-y-4">
                <Panel>
                  <p className="font-display text-[1.25rem]">Hedef Müşteri Profili</p>
                  <p className="mt-1 text-[0.82rem] text-mute">İşletmen için ideal müşteri kitlesi:</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {d.idealCustomers.map((c) => (
                      <span key={c.profile} className="rounded-full border border-white bg-ivory px-3.5 py-1.5 text-[0.8rem]">{c.profile}</span>
                    ))}
                  </div>
                  <Table columns={["Profil", "Nerede bulunur", "Satın alma sinyali"]} rows={d.idealCustomers.map((c) => [c.profile, c.where, c.signal])} />
                </Panel>
                <Panel>
                  <Label>Satış Süreci</Label>
                  <ol className="relative mt-2 grid grid-cols-4">
                    <span className="absolute left-[12.5%] right-[12.5%] top-[11px] h-[2px] bg-lav-deep/80" aria-hidden />
                    {stages.map((s) => (
                      <li key={s} className="relative flex flex-col items-center gap-2">
                        <span className="grid size-6 place-items-center rounded-full bg-lav-deep text-white ring-4 ring-white/70"><Check size={12} /></span>
                        <span className="text-[0.78rem] text-ink-2">{s}</span>
                      </li>
                    ))}
                  </ol>
                </Panel>
                <div className="grid gap-4 md:grid-cols-2">
                  {d.prospecting.map((p) => (
                    <Panel key={p.tactic}><Label>{p.tactic}</Label><Bullets items={p.steps} /></Panel>
                  ))}
                </div>
              </div>
            ),
          },
          {
            label: "Satış Mesajları",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                {d.outreach.map((o) => (
                  <Panel key={o.channel + o.context}>
                    <Pill>{o.channel}</Pill>
                    <p className="mt-2 text-[0.75rem] text-mute">{o.context}</p>
                    <p className="mt-2 whitespace-pre-line text-[0.85rem] leading-relaxed text-ink-2">{o.message}</p>
                  </Panel>
                ))}
                <Panel className="md:col-span-2"><Label>Takip mesajları</Label>
                  <Table columns={["Zaman", "Mesaj"]} rows={d.followUps.map((f) => [f.timing, f.message])} />
                </Panel>
              </div>
            ),
          },
          {
            label: "Teklifler",
            content: (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  {d.packages.map((p) => (
                    <Panel key={p.name}>
                      <p className="font-semibold">{p.name}</p>
                      <p className="mt-1 font-display text-[1.6rem]">{p.price}</p>
                      <div className="mt-3"><Bullets items={p.includes} /></div>
                    </Panel>
                  ))}
                </div>
                <Panel><Label>Teklif şablonu</Label><p className="whitespace-pre-line text-[0.84rem] leading-relaxed text-ink-2">{d.proposal}</p></Panel>
                <Table columns={["İtiraz", "Yanıt"]} rows={d.objections.map((o) => [o.objection, o.response])} />
              </div>
            ),
          },
        ]}
      />
      <DocFooter docId={docId} />
    </Card>
  );
}
