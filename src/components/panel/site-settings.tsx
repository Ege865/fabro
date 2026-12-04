"use client";

import { useActionState } from "react";
import { saveSiteAction, type FormState } from "@/app/panel/ops-actions";
import { ArrowUpRight } from "@/components/ui/icons";

/** Publish the Web Studio copy as a live one-page site with a contact form. */
export function SiteSettings({ slug, published, email, ready }: { slug: string; published: boolean; email: string; ready: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSiteAction, {});
  const url = `/s/${slug}`;
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-[1.35rem]">Web sayfanı yayınla</p>
          <p className="mt-0.5 max-w-[52ch] text-[0.8rem] text-mute">
            Web Stüdyosu metinleri ve marka renklerinle tek sayfalık bir site. İletişim formundan gelenler Satış Hattı&apos;na müşteri adayı olarak düşer.
          </p>
        </div>
        {published && ready && (
          <a href={url} target="_blank" className="btn btn-glass btn-sm">
            Sayfayı aç <ArrowUpRight size={14} />
          </a>
        )}
      </div>
      {!ready ? (
        <p className="mt-4 rounded-[12px] bg-warn-soft px-4 py-3 text-[0.82rem] text-warn">Yayınlamak için önce “İçerik Oluştur” ile site metinlerini üret.</p>
      ) : (
        <form action={action} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block text-[0.78rem] text-ink-2">
            Adres
            <span className="mt-1 flex items-center rounded-[10px] border border-line bg-paper pl-3 text-[0.85rem] text-mute focus-within:border-ink">
              /s/
              <input name="slug" defaultValue={slug} maxLength={48} className="h-11 min-w-0 flex-1 bg-transparent pr-3 text-ink outline-none" aria-label="Sayfa adresi" />
            </span>
          </label>
          <label className="block text-[0.78rem] text-ink-2">
            Bildirim e-postası (isteğe bağlı)
            <input name="email" type="email" defaultValue={email} placeholder="ornek@isletme.com" className="field mt-1 !h-11" />
          </label>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-[0.82rem]">
              <input type="checkbox" name="published" defaultChecked={published} className="size-4 accent-[var(--color-lav-deep)]" />
              Yayında
            </label>
            <button type="submit" disabled={pending} className="btn btn-plum btn-sm !h-11">Kaydet</button>
          </div>
          {state.error && <p role="alert" className="text-[0.8rem] text-err sm:col-span-3">{state.error}</p>}
          {state.ok && <p className="text-[0.8rem] text-ok sm:col-span-3">Kaydedildi.</p>}
        </form>
      )}
    </div>
  );
}
