import type { Metadata } from "next";
import { ForgotForm } from "../reset-forms";

export const metadata: Metadata = { title: "Şifremi unuttum" };

export default function ForgotPage() {
  return (
    <div className="animate-rise">
      <h1 className="display text-[2.4rem]">Şifreni yenile.</h1>
      <p className="mb-9 mt-3 text-[0.95rem] text-mute">E-posta adresini yaz; sana bir yenileme bağlantısı gönderelim.</p>
      <ForgotForm />
    </div>
  );
}
