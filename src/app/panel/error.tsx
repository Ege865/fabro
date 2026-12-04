"use client";

import Link from "next/link";

/** Panel-wide error boundary: say what happened, offer a way forward, never a blank page. */
export default function PanelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-[34rem] py-20 text-center">
      <p className="font-mono text-[0.75rem] text-faint">Hata{error.digest ? ` · ${error.digest}` : ""}</p>
      <h1 className="display mt-3 text-[2.2rem]">Bu sayfa şu an açılamadı.</h1>
      <p className="mt-3 text-[0.95rem] text-mute">Verilerin güvende. Sayfayı yeniden yüklemeyi dene; sorun sürerse ana sayfaya dön.</p>
      <div className="mt-7 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-plum btn-sm">Tekrar dene</button>
        <Link href="/panel" className="btn btn-glass btn-sm">Ana sayfa</Link>
      </div>
    </div>
  );
}
