"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestReset, resetPassword } from "./actions";
import { Field, Spinner } from "@/components/ui/field";
import { ArrowRight } from "@/components/ui/icons";

export function ForgotForm() {
  const [state, action, pending] = useActionState<{ sent?: boolean; error?: string }, FormData>(requestReset, {});
  if (state.sent) {
    return (
      <div className="rounded-lg border border-ok/25 bg-ok-soft px-4 py-4 text-[0.9rem] text-ok">
        Bu e-postayla bir hesap varsa şifre yenileme bağlantısı gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et.
      </div>
    );
  }
  return (
    <form action={action} className="space-y-5" noValidate>
      <Field label="E-posta" name="email" type="email" autoComplete="email" required error={state.error} />
      <button type="submit" disabled={pending} className="btn btn-ink h-12 w-full">
        {pending && <Spinner />} Bağlantı gönder {!pending && <ArrowRight className="arrow" size={16} />}
      </button>
      <p className="text-center text-[0.875rem] text-mute">
        <Link href="/giris" className="link-draw text-ink">Girişe dön</Link>
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<{ error?: string }, FormData>(resetPassword, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="token" value={token} />
      <Field label="Yeni şifre" name="password" type="password" autoComplete="new-password" minLength={8} hint="En az 8 karakter." required error={state.error} />
      <button type="submit" disabled={pending} className="btn btn-ink h-12 w-full">
        {pending && <Spinner />} Şifreyi kaydet
      </button>
    </form>
  );
}
