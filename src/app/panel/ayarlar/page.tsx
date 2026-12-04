import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { Card, CardHead } from "@/components/panel/kit";
import { updateProfileName } from "../actions";
import { logout } from "@/app/(auth)/actions";
import { plans } from "@/config/plans";
import { ArrowRight, Logout } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Ayarlar" };

export default async function SettingsPage() {
  const { user } = await getWorkspace();
  const plan = plans[user.plan];
  return (
    <div className="space-y-5">
      <h1 className="display text-[clamp(2rem,3.4vw,2.7rem)]">Ayarlar</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <CardHead title="Profil" />
          <form action={updateProfileName} className="mt-4 space-y-3">
            <label className="block text-[0.82rem] text-ink-2">
              Ad soyad
              <input name="name" defaultValue={user.name} maxLength={80} className="field mt-1.5" />
            </label>
            <label className="block text-[0.82rem] text-ink-2">
              E-posta
              <input value={user.email} readOnly className="field mt-1.5 text-mute" />
            </label>
            <button type="submit" className="btn btn-ink btn-sm">Kaydet</button>
          </form>
        </Card>
        <Card className="p-6">
          <CardHead title="Paket ve krediler" href="/panel/abonelik" linkLabel="Yönet" />
          <p className="mt-4 font-display text-[2rem]">{plan.name}</p>
          <p className="text-[0.85rem] text-mute">{user.credits} AI kredisi kaldı</p>
          <Link href="/panel/abonelik" className="btn btn-plum btn-sm mt-5">
            Paketleri İncele <ArrowRight size={14} />
          </Link>
        </Card>
        <Card className="p-6">
          <CardHead title="Verilerin" sub="Belgelerini Markdown olarak indirebilir, hesabının silinmesini isteyebilirsin." />
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/panel/belgeler" className="btn btn-glass btn-sm">Belgelere git</Link>
            <Link href="/yasal/kvkk" className="btn btn-glass btn-sm">KVKK hakların</Link>
          </div>
        </Card>
        <Card className="p-6">
          <CardHead title="Oturum" />
          <form action={logout} className="mt-4">
            <button type="submit" className="btn btn-ghost btn-sm">
              <Logout size={15} /> Çıkış yap
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
