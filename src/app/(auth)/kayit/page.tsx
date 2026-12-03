import type { Metadata } from "next";
import { RegisterForm } from "../forms";
import { plans } from "@/config/plans";

export const metadata: Metadata = { title: "Hesap oluştur" };

export default async function RegisterPage({ searchParams }: PageProps<"/kayit">) {
  const sp = await searchParams;
  const plan = typeof sp.paket === "string" ? sp.paket : undefined;
  return (
    <div className="animate-rise">
      <h1 className="display text-[2.6rem]">İşini kurmaya başla.</h1>
      <p className="mb-9 mt-3 text-[0.95rem] leading-relaxed text-mute">
        Ücretsiz deneme hesabınla {plans.deneme.credits} AI kredisi kazanırsın. Kredi kartı gerekmez.
      </p>
      <RegisterForm plan={plan} />
    </div>
  );
}
