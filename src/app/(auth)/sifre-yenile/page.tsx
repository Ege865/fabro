import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "../reset-forms";

export const metadata: Metadata = { title: "Yeni şifre" };

export default async function ResetPage({ searchParams }: PageProps<"/sifre-yenile">) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  return (
    <div className="animate-rise">
      <h1 className="display text-[2.4rem]">Yeni şifreni belirle.</h1>
      {token ? (
        <div className="mt-9"><ResetForm token={token} /></div>
      ) : (
        <p className="mt-4 text-mute">Bağlantı eksik. <Link href="/sifremi-unuttum" className="underline">Yeni bağlantı iste</Link>.</p>
      )}
    </div>
  );
}
