import type { Metadata } from "next";
import { LoginForm } from "../forms";

export const metadata: Metadata = { title: "Giriş yap" };

export default async function LoginPage({ searchParams }: PageProps<"/giris">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <div className="animate-rise">
      <h1 className="display text-[2.6rem]">Tekrar hoş geldin.</h1>
      <p className="mb-9 mt-3 text-[0.95rem] text-mute">İşin kaldığın yerden seni bekliyor.</p>
      <LoginForm next={next} />
    </div>
  );
}
