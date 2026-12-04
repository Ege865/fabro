"use client";

import { useActionState } from "react";
import { changePassword, deleteAccount } from "@/app/panel/ops-actions";
import { Field } from "@/components/ui/field";

export function PasswordForm() {
  const [state, action, pending] = useActionState<{ error?: string; ok?: boolean }, FormData>(changePassword, {});
  return (
    <form action={action} className="mt-4 space-y-3">
      <Field label="Mevcut şifre" name="current" type="password" autoComplete="current-password" required />
      <Field label="Yeni şifre" name="next" type="password" autoComplete="new-password" minLength={8} hint="En az 8 karakter. Değiştirince tekrar giriş yaparsın." required error={state.error} />
      <button type="submit" disabled={pending} className="btn btn-ink btn-sm">Şifreyi değiştir</button>
    </form>
  );
}

export function DeleteForm() {
  const [state, action, pending] = useActionState<{ error?: string }, FormData>(deleteAccount, {});
  return (
    <form action={action} className="mt-4 space-y-3">
      <p className="text-[0.82rem] leading-relaxed text-ink-2">Hesabın, işletmelerin, belgelerin, görevlerin ve tüm kayıtların kalıcı olarak silinir. Bu işlem geri alınamaz.</p>
      <label className="block text-[0.8rem] text-ink-2">
        Onaylamak için <span className="font-semibold">sil</span> yaz
        <input name="confirm" autoComplete="off" className="field mt-1.5 !h-10" />
      </label>
      {state.error && <p role="alert" className="text-[0.8rem] text-err">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-sm border border-err/40 text-err hover:bg-err-soft">Hesabımı kalıcı olarak sil</button>
    </form>
  );
}
