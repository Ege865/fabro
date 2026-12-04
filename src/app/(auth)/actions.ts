"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { endSession, hashPassword, startSession, verifyPassword } from "@/server/auth";
import { createUser, getUserAuthByEmail, logEvent } from "@/server/data";
import { isPlanId } from "@/config/plans";
import { consumeReset, createReset, setPassword } from "@/server/ops";
import { appUrl, sendMail } from "@/server/mail";

export interface AuthState {
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password" | "consent", string>>;
  values?: { name?: string; email?: string };
}

const Email = z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi gir.").max(160);

const Register = z.object({
  name: z.string().trim().min(2, "Adını yaz.").max(80),
  email: Email,
  password: z.string().min(8, "Şifre en az 8 karakter olmalı.").max(128),
  consent: z.literal("on", { message: "Devam etmek için aydınlatma metnini onaylamalısın." }),
  plan: z.string().optional(),
});

export async function register(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(form) as Record<string, string>;
  const parsed = Register.safeParse(raw);
  const values = { name: raw.name ?? "", email: raw.email ?? "" };
  if (!parsed.success) {
    const fieldErrors: AuthState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<AuthState["fieldErrors"]>;
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors, values };
  }
  const { name, email, password, plan } = parsed.data;
  if (getUserAuthByEmail(email)) {
    return { fieldErrors: { email: "Bu e-posta ile bir hesap zaten var. Giriş yapmayı dene." }, values };
  }
  const user = createUser({ email, name, passwordHash: await hashPassword(password), plan: isPlanId(plan) ? plan : "deneme" });
  await startSession(user.id);
  redirect(isPlanId(plan) && plan !== "deneme" ? `/panel/abonelik?secilen=${plan}` : "/panel");
}

/* Basic brute-force brake: 5 failed attempts per e-mail per 15 minutes (per instance). */
const failures = new Map<string, { count: number; until: number }>();

const Login = z.object({ email: Email, password: z.string().min(1, "Şifreni yaz.").max(128) });

export async function login(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(form) as Record<string, string>;
  const values = { email: raw.email ?? "" };
  const parsed = Login.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: AuthState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<AuthState["fieldErrors"]>;
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors, values };
  }
  const { email, password } = parsed.data;
  const f = failures.get(email);
  if (f && f.count >= 5 && f.until > Date.now()) {
    return { error: "Çok fazla hatalı deneme. Lütfen 15 dakika sonra tekrar dene.", values };
  }
  const found = getUserAuthByEmail(email);
  const ok = found ? await verifyPassword(password, found.passwordHash) : false;
  if (!found || !ok) {
    const next = f && f.until > Date.now() ? f.count + 1 : 1;
    failures.set(email, { count: next, until: Date.now() + 15 * 60_000 });
    return { error: "E-posta veya şifre hatalı.", values };
  }
  failures.delete(email);
  await startSession(found.user.id);
  logEvent(found.user.id, null, "login");
  const nextUrl = typeof raw.next === "string" && raw.next.startsWith("/panel") ? raw.next : "/panel";
  redirect(nextUrl);
}

export async function logout() {
  await endSession();
  redirect("/");
}

/* ───────────── Password reset ───────────── */

export async function requestReset(_prev: { sent?: boolean; error?: string }, form: FormData): Promise<{ sent?: boolean; error?: string }> {
  const email = Email.safeParse(form.get("email"));
  if (!email.success) return { error: "Geçerli bir e-posta adresi gir." };
  const found = getUserAuthByEmail(email.data);
  // Same answer whether or not the account exists, so addresses can't be probed.
  if (found) {
    const { randomBytes, createHash } = await import("node:crypto");
    const token = randomBytes(32).toString("base64url");
    createReset(createHash("sha256").update(token).digest("hex"), found.user.id);
    await sendMail(
      found.user.email,
      "FABRO şifre sıfırlama",
      `Merhaba ${found.user.name},\n\nŞifreni yenilemek için bu bağlantıyı 1 saat içinde aç:\n${appUrl()}/sifre-yenile?token=${token}\n\nBu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.`,
    );
  }
  return { sent: true };
}

export async function resetPassword(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const token = String(form.get("token") ?? "");
  const pw = String(form.get("password") ?? "");
  if (pw.length < 8) return { error: "Şifre en az 8 karakter olmalı." };
  const { createHash } = await import("node:crypto");
  const userId = consumeReset(createHash("sha256").update(token).digest("hex"));
  if (!userId) return { error: "Bağlantı geçersiz ya da süresi dolmuş. Yeni bir bağlantı iste." };
  setPassword(userId, await hashPassword(pw));
  redirect("/giris?sifre=degisti");
}
