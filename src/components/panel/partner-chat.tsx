"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Markdown } from "./markdown";
import { ArrowUpRight, Check, Send, Spark } from "@/components/ui/icons";
import type { ChatMessage, PartnerAction } from "@/lib/types";

type Msg = Pick<ChatMessage, "role" | "content" | "actions"> & { id: string; streaming?: boolean; error?: boolean };

const actionVerb: Record<PartnerAction["type"], string> = {
  task: "Görev eklendi",
  task_done: "Görev tamamlandı",
  goal: "Hedef kaydedildi",
  memory: "Hafızaya yazıldı",
  document: "Belge kaydedildi",
  business: "İşletme güncellendi",
  navigate: "Modüle git",
};

export function PartnerChat({ initial, businessName, suggestions, autoAsk, disabledReason }: { initial: Msg[]; businessName: string; suggestions: string[]; autoAsk?: string; disabledReason?: string }) {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const asked = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: messages.length > initial.length ? "smooth" : "auto", block: "end" });
  }, [messages, initial.length]);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || busy) return;
      setBusy(true);
      setInput("");
      const uid = `u-${Date.now()}`;
      const aid = `a-${Date.now()}`;
      setMessages((m) => [...m, { id: uid, role: "user", content: message, actions: [] }, { id: aid, role: "assistant", content: "", actions: [], streaming: true }]);
      const patch = (fn: (m: Msg) => Msg) => setMessages((all) => all.map((x) => (x.id === aid ? fn(x) : x)));

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch("/api/partner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }), signal: ctrl.signal });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "Yanıt alınamadı.");
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        let sawAction = false;
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line) continue;
            const ev = JSON.parse(line) as { t: string; d?: string; a?: PartnerAction; m?: string };
            if (ev.t === "text" && ev.d) patch((x) => ({ ...x, content: x.content + ev.d }));
            else if (ev.t === "action" && ev.a) {
              sawAction = true;
              const a = ev.a;
              patch((x) => ({ ...x, actions: [...x.actions, a] }));
            } else if (ev.t === "error") patch((x) => ({ ...x, content: x.content || ev.m || "Hata", error: true }));
          }
        }
        patch((x) => ({ ...x, streaming: false }));
        void sawAction;
        router.refresh(); // credits, sidebar and tasks reflect what the partner did
      } catch (e) {
        if ((e as Error).name === "AbortError") patch((x) => ({ ...x, streaming: false, content: x.content || "Durduruldu." }));
        else patch((x) => ({ ...x, streaming: false, error: true, content: e instanceof Error ? e.message : "Yanıt alınamadı." }));
      } finally {
        setBusy(false);
        abortRef.current = null;
        taRef.current?.focus();
      }
    },
    [busy, router],
  );

  useEffect(() => {
    if (autoAsk && !asked.current && !disabledReason) {
      asked.current = true;
      router.replace("/panel/ortak");
      void send(autoAsk);
    }
  }, [autoAsk, send, router, disabledReason]);

  return (
    <div className="flex min-h-[calc(100svh-12rem)] flex-col">
      <div className="flex-1">
        {messages.length === 0 ? (
          <div className="py-10 animate-rise">
            <p className="display max-w-[22ch] text-[clamp(2rem,4vw,3rem)]">{businessName} hakkında konuşalım.</p>
            <p className="mt-4 max-w-[52ch] text-[0.98rem] leading-relaxed text-mute">
              Profilini, seçtiğin fikri, belgelerini, görevlerini ve kararlarını biliyorum. Bana bir soru sor ya da bir iş ver; gerekirse görev açar, belge hazırlar, hedef kaydederim.
            </p>
            <div className="mt-8 grid gap-2 sm:grid-cols-2">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} disabled={!!disabledReason} className="group flex items-start justify-between gap-3 rounded-[12px] border border-line bg-paper p-4 text-left text-[0.9rem] text-ink-2 transition-all hover:border-ink hover:text-ink disabled:opacity-50">
                  {s}
                  <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-faint group-hover:text-ink" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ol className="space-y-8 pb-6" aria-live="polite">
            {messages.map((m) => (
              <li key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
                {m.role === "user" ? (
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-[18px] rounded-br-[6px] bg-ink px-4 py-3 text-[0.95rem] leading-relaxed text-paper">{m.content}</div>
                ) : (
                  <div className="max-w-[46rem]">
                    <p className="eyebrow mb-2 flex items-center gap-2"><Spark size={12} className="text-lav" /> FABRO</p>
                    {m.content ? (
                      <div className={m.error ? "rounded-lg border border-err/25 bg-err-soft px-4 py-3 text-[0.9rem] text-err" : m.streaming ? "caret" : ""}>
                        {m.error ? m.content : <Markdown text={m.content} />}
                      </div>
                    ) : m.streaming ? (
                      <div className="flex gap-1.5 py-2" aria-label="Yazıyor">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className="size-1.5 animate-pulse rounded-full bg-lav" style={{ animationDelay: `${i * 160}ms` }} />
                        ))}
                      </div>
                    ) : null}
                    {m.actions.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {m.actions.map((a, i) => (
                          <li key={i} className="animate-rise">
                            {a.href ? (
                              <Link href={a.href} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-lav-soft bg-lav-mist px-3 py-1.5 text-[0.78rem] text-lav-deep transition-colors hover:border-lav">
                                <Check size={13} className="shrink-0" />
                                <span className="truncate">{actionVerb[a.type]}: {a.label}</span>
                                <ArrowUpRight size={12} className="shrink-0" />
                              </Link>
                            ) : (
                              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[0.78rem] text-ink-2">
                                <Check size={13} className="shrink-0 text-lav" />
                                <span className="truncate">{actionVerb[a.type]}: {a.label}</span>
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="sticky bottom-4 mt-4"
      >
        <div className="flex items-end gap-2 rounded-[18px] border border-line bg-paper p-2 shadow-[0_20px_50px_-30px_rgba(30,20,10,0.4)] transition-colors focus-within:border-ink">
          <label htmlFor="chat-input" className="sr-only">Mesajın</label>
          <textarea
            id="chat-input"
            ref={taRef}
            rows={1}
            value={input}
            maxLength={4000}
            disabled={!!disabledReason}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(200, e.target.scrollHeight)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send(input);
              }
            }}
            placeholder={disabledReason ?? "İş ortağına yaz… (Shift+Enter yeni satır)"}
            className="max-h-[200px] min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[0.95rem] leading-relaxed outline-none placeholder:text-faint"
          />
          {busy ? (
            <button type="button" onClick={() => abortRef.current?.abort()} className="btn btn-ghost btn-sm !h-11 shrink-0">
              Durdur
            </button>
          ) : (
            <button type="submit" disabled={!input.trim() || !!disabledReason} className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-ink-3 disabled:opacity-30" aria-label="Gönder">
              <Send size={18} />
            </button>
          )}
        </div>
        <p className="mt-2 px-2 text-[0.72rem] text-faint">Her mesaj 1 AI kredisi kullanır. FABRO hata yapabilir; önemli kararlardan önce doğrula.</p>
      </form>
    </div>
  );
}
