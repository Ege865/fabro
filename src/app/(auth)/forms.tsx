"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "./actions";
import { Field, Spinner } from "@/components/ui/field";
import { ArrowRight } from "@/components/ui/icons";
import { plans, isPlanId } from "@/config/plans";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && (
        <p role="alert" className="rounded-lg border border-err/25 bg-err-soft px-4 py-3 text-[0.875rem] text-err animate-fade">
          {state.error}
        </p>
      )}
      <Field label="E-posta" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Field label="Şifre" name="password" type="password" autoComplete="current-password" required error={state.fieldErrors?.password} />
      <p className="-mt-2 text-right text-[0.8rem]">
        <Link href="/sifremi-unuttum" className="text-mute hover:text-ink">Şifremi unuttum</Link>
      </p>
      <button type="submit" disabled={pending} className="btn btn-ink h-12 w-full">
        {pending ? <Spinner /> : null}
        {pending ? "Giriş yapılıyor" : "Giriş yap"}
        {!pending && <ArrowRight className="arrow" size={16} />}
      </button>
      <p className="text-center text-[0.875rem] text-mute">
        Hesabın yok mu?{" "}
        <Link href="/kayit" className="link-draw text-ink">
          Ücretsiz hesap oluştur
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ plan }: { plan?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(register, {});
  const chosen = isPlanId(plan) && plan !== "deneme" ? plans[plan] : null;
  return (
    <form action={action} className="space-y-5" noValidate>
      {chosen && (
        <div className="flex items-center justify-between rounded-lg border border-lav-soft bg-lav-mist px-4 py-3 text-[0.85rem]">
          <span className="text-ink-2">
            Seçilen paket: <span className="font-medium text-ink">{chosen.name}</span>
          </span>
          <span className="text-mute">Önce deneme hesabın açılır</span>
        </div>
      )}
      <input type="hidden" name="plan" value={plan ?? ""} />
      <Field label="Adın" name="name" autoComplete="name" required defaultValue={state.values?.name} error={state.fieldErrors?.name} />
      <Field label="E-posta" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Field
        label="Şifre"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="En az 8 karakter."
        error={state.fieldErrors?.password}
      />
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[0.85rem] leading-snug text-ink-2">
          <input type="checkbox" name="consent" className="mt-0.5 size-4 shrink-0 accent-[var(--color-ink)]" />
          <span>
            <Link href="/yasal/kvkk" target="_blank" className="underline underline-offset-2 hover:text-ink">
              KVKK aydınlatma metnini
            </Link>{" "}
            okudum; iş bilgilerimin bana özel çıktılar üretmek için işlenmesini kabul ediyorum.
          </span>
        </label>
        {state.fieldErrors?.consent && <p className="mt-1.5 text-[0.8rem] text-err">{state.fieldErrors.consent}</p>}
      </div>
      <button type="submit" disabled={pending} className="btn btn-ink h-12 w-full">
        {pending ? <Spinner /> : null}
        {pending ? "Hesabın oluşturuluyor" : "Hesabımı oluştur"}
        {!pending && <ArrowRight className="arrow" size={16} />}
      </button>
      <p className="text-center text-[0.875rem] text-mute">
        Zaten hesabın var mı?{" "}
        <Link href="/giris" className="link-draw text-ink">
          Giriş yap
        </Link>
      </p>
    </form>
  );
}
