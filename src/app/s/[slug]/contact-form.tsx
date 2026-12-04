"use client";

import { useState } from "react";

export function ContactForm({ slug, business, color }: { slug: string; business: string; color: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/site-lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, slug }) });
    const out = await res.json().catch(() => ({}));
    if (res.ok) setState("done");
    else {
      setState("error");
      setMsg(out.error ?? "Gönderilemedi, tekrar dener misin?");
    }
  }

  if (state === "done") return <p className="rounded-2xl bg-[#f3f7f2] p-6 text-[1rem]">Teşekkürler! Mesajın {business} ekibine ulaştı.</p>;

  return (
    <form onSubmit={submit} className="space-y-3">
      <input name="name" required maxLength={120} placeholder="Adın soyadın" className="field" aria-label="Ad soyad" />
      <input name="contact" required maxLength={160} placeholder="E-posta veya telefon" className="field" aria-label="E-posta veya telefon" />
      <textarea name="message" rows={4} maxLength={2000} placeholder="Mesajın" className="field" aria-label="Mesaj" />
      {/* honeypot: bots fill it, people never see it */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2.5 text-[0.8rem] leading-snug text-ink-2">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4 shrink-0" />
        Bilgilerimin {business} tarafından yalnızca benimle iletişim kurmak amacıyla işlenmesini kabul ediyorum (KVKK).
      </label>
      <button type="submit" disabled={state === "sending"} className="w-full rounded-full px-6 py-3 font-medium text-white disabled:opacity-60" style={{ background: color }}>
        {state === "sending" ? "Gönderiliyor…" : "Gönder"}
      </button>
      {state === "error" && <p role="alert" className="text-[0.85rem] text-err">{msg}</p>}
    </form>
  );
}
