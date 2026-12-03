import "server-only";
import { AIError } from "./ai/provider";

export const json = (data: unknown, status = 200) => Response.json(data, { status });

export const fail = (status: number, message: string, code?: string) =>
  Response.json({ error: message, code }, { status });

export const unauthorized = () => fail(401, "Oturumun sona ermiş. Lütfen tekrar giriş yap.", "unauthorized");

export function aiFailure(err: unknown) {
  if (err instanceof AIError) {
    const status = err.code === "not_configured" ? 503 : err.code === "rate_limited" ? 429 : err.code === "refusal" ? 422 : 502;
    return fail(status, err.message, err.code);
  }
  console.error(err);
  return fail(500, "Beklenmeyen bir hata oluştu. Tekrar dener misin?", "internal");
}

export const outOfCredits = () =>
  fail(402, "AI kredin bu işlem için yeterli değil. Paketini yükselterek devam edebilirsin.", "credits");
